'use client';
/**
 * Home: Bitborne Village. The whole curriculum as a 3D island (VillageScene) with a game HUD
 * on top: the player card, streak and XP, a minimap, and today's quest as a parchment scroll.
 * Tap a house to see that day; tap a town's sign to see its levels and switch track.
 */
import { AnimatePresence, motion } from 'motion/react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Avatar, Resources } from '@/components/AppShell';
import { CloudSave, Hut, MapIcon, Shield, Ship, Stall } from '@/components/icons';
import Shop from '@/components/Shop';
import CharacterIcon from '@/components/CharacterIcon';
import { REWARD_TEXT, resolveWearing, SHOP, shopItem } from '@/game/shop';
import { overlayClosed, overlayOpened } from '@/lib/ui';
import Tour, { setTourStep, TOUR, tourTarget, useTourStep } from '@/components/Tour';
import type { VillageDistrict, VillageFocus, VillageHouse, VillageTown } from '@/components/three/VillageScene';
import { getRoadmap, languageInfo, LEVELS } from '@/game/content/catalog';
import { levelProgress } from '@/game/engine';
import { selectDisplayStreak, trackView, useHydrated, useProgress } from '@/game/progressStore';
import { useSync } from '@/game/sync/cloudSync';
import { useDailyResetCountdown } from '@/game/useCountdown';
import { useVillageTowns } from '@/game/village';
import VoyageHud from '@/components/VoyageHud';
import { langForIsland, useVoyage } from '@/game/voyage';
import { useAssistant } from '@/assistant/agent';
import { useAuth } from '@/lib/auth';
import { ACCENTS, useSettings } from '@/lib/settings';
import { haptic } from '@/lib/haptics';

const VillageScene = dynamic(() => import('@/components/three/VillageScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0" style={{ background: 'linear-gradient(#8fd3f2, #2aa5d6 45%, #1673a8)' }} aria-hidden />,
});

const KIND_LABEL: Record<string, string> = {
  blocks: 'Block coding', quiz: 'Quick question', debug: 'Bug hunt', syntax: 'Write code', challenge: 'Challenge', boss: 'Boss fight',
};

// ─────────────────────── HUD pieces ───────────────────────

/** Top-left: the player's portrait in a gold frame with a name plate, and their resources. */
/** The hero's name: the nickname from Profile, else the account's first name, else "Adventurer". */
function useHeroName() {
  const nick = useSettings(s => s.nickname);
  const first = useAuth(s => s.user?.displayName?.split(' ')[0]);
  return nick.trim() || first || 'Adventurer';
}

/** The player's portrait, name and resources, top left. At sea (`compact`) it shrinks to the portrait and coins, out of the way of the sea ahead. */
function PlayerCard({ compact = false }: { compact?: boolean }) {
  const name = useHeroName();
  const rawWear = useProgress(s => s.wearing), owned = useProgress(s => s.shop);
  const hero = useMemo(() => resolveWearing(rawWear, owned ?? []).character, [rawWear, owned]);
  const accent = useSettings(s => s.accent);
  const accentHex = ACCENTS.find(a => a.id === accent)?.hex ?? '#b8f03a';
  return (
    <div className="flex items-start gap-2.5">
      <Link href="/profile/" aria-label="Your profile" className={`relative grid shrink-0 place-items-center rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#ffe08a] to-[#d99a1c] p-1 shadow-[0_4px_0_#7a5208,0_4px_0_3px_#140b05] ${compact ? 'h-12 w-12' : 'h-[60px] w-[60px]'}`}>
        <CharacterIcon id={hero} size={compact ? 38 : 50} accent={accentHex} />
      </Link>
      <div className="flex min-w-0 flex-col gap-1.5 pt-0.5">
        <span className={`font-game outlined truncate leading-none text-[#fffdf6] ${compact ? 'text-base' : 'text-lg'}`}>{name}</span>
        <Resources coinsOnly={compact} />
      </div>
    </div>
  );
}

/** A round, chunky game button with an icon and a small outlined label underneath. */
/** `short` is the label on phones, where two buttons sit side by side. */
function HudButton({ icon, label, short, onClick, href, glow }: { icon: React.ReactNode; label: string; short?: string; onClick?: () => void; href?: string; glow?: boolean }) {
  const inner = (
    <motion.span whileTap={{ scale: 0.9 }} whileHover={{ y: -2 }} className="flex flex-col items-center gap-1">
      <span className={`${glow ? 'tour-glow ' : ''}relative grid h-11 w-11 place-items-center rounded-full border-[3px] border-[#140b05] bg-gradient-to-b from-[#7a5232] to-[#4f321d] shadow-[0_3px_0_#2a190e,0_3px_0_3px_#140b05] [&_svg]:h-6 [&_svg]:w-6 sm:h-14 sm:w-14 sm:shadow-[0_4px_0_#2a190e,0_4px_0_3px_#140b05] sm:[&_svg]:h-[30px] sm:[&_svg]:w-[30px]`}>
        <span className="pointer-events-none absolute inset-x-2 top-1 h-[40%] rounded-full bg-gradient-to-b from-white/30 to-white/0" />
        {icon}
      </span>
      {/* A small wood tag below the button's shadow, so it never sits on the button or the busy scene. */}
      <span className="mt-1.5 whitespace-nowrap rounded-full border-2 border-[#140b05] bg-[#3a2414]/95 px-2 py-[3px] font-game text-[10px] leading-none tracking-wide text-[#fff3dc] shadow-[0_2px_0_#140b05] sm:mt-2 sm:text-[11px]">{short ? <><span className="sm:hidden">{short}</span><span className="max-sm:hidden">{label}</span></> : label}</span>
    </motion.span>
  );
  return href ? <Link href={href} aria-label={label}>{inner}</Link> : <button onClick={onClick} aria-label={label}>{inner}</button>;
}

/** A curved arrow for the turn buttons; dir -1 turns left, 1 turns right. */
function Turn({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}>
      <path d="M7 19a10 10 0 1 0 3-11" fill="none" stroke="#140b05" strokeWidth="6" strokeLinecap="round" />
      <path d="M7 19a10 10 0 1 0 3-11" fill="none" stroke="#ffd84a" strokeWidth="3" strokeLinecap="round" />
      <path d="M4 4 L12 6 L8 13 Z" fill="#ffd84a" stroke="#140b05" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function MapButtons({ onWorld, worldView, onSail, onShop, glow }: { onWorld: () => void; worldView: boolean; onSail: () => void; onShop: () => void; glow: 'shop' | 'sail' | null }) {
  const hydrated = useHydrated();
  const tasks = useProgress(s => s.counters.tasksCompleted);
  const guest = useAuth(s => s.status === 'signedOut');
  return (
    <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-2.5 sm:gap-x-2 sm:gap-y-3.5">
      <HudButton icon={worldView ? <Hut size={30} /> : <MapIcon size={30} />} label={worldView ? 'My island' : 'World map'} short={worldView ? 'Island' : 'Map'} onClick={onWorld} />
      <HudButton icon={<Ship size={30} />} label="Set sail" short="Sail" onClick={onSail} glow={glow === 'sail'} />
      <HudButton icon={<Stall size={30} />} label="Shop" onClick={onShop} glow={glow === 'shop'} />
      {guest && hydrated && tasks > 0 ? <HudButton icon={<CloudSave size={30} />} label="Save" href="/profile/" /> : <span aria-hidden />}
      <HudButton icon={<Turn dir={-1} />} label="Turn left" short="Left" onClick={() => window.dispatchEvent(new CustomEvent('bb-turn', { detail: -1 }))} />
      <HudButton icon={<Turn dir={1} />} label="Turn right" short="Right" onClick={() => window.dispatchEvent(new CustomEvent('bb-turn', { detail: 1 }))} />
    </div>
  );
}

/** A tiny map of the island: a dot per town. Tap one to fly there. */
function Minimap({ towns, onTown, onWorld }: { towns: VillageTown[]; onTown: (t: VillageTown) => void; onWorld: () => void }) {
  return (
    <div className="panel hidden rounded-3xl p-3 lg:block">
      <p className="font-game mb-1 text-center text-sm text-white/70">Archipelago</p>
      <svg viewBox="-60 -60 120 120" className="h-40 w-40" role="group" aria-label="Archipelago map">
        <circle r="58" fill="#2a9fd0" />
        <circle r="44" fill="none" stroke="#62dfe0" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.7" />
        <circle r="8" fill="#9ad25a" stroke="#f6e2b0" strokeWidth="2" onClick={onWorld} className="cursor-pointer" />
        {towns.map((t, i) => {
          const a = Math.PI / 2 + (i * Math.PI * 2) / towns.length;
          // Rounded: the server and the browser must print exactly the same numbers.
          const x = Math.round(Math.cos(a) * 4100) / 100, y = Math.round(Math.sin(a) * 4100) / 100;
          return (
            <g key={t.id} transform={`translate(${x} ${y})`} onClick={() => onTown(t)} className="cursor-pointer" role="button" aria-label={t.name}>
              <circle r="11" fill="#86c95a" stroke="#f6e2b0" strokeWidth="2.5" />
              <circle r={t.active ? 5.5 : 4} fill={t.color} stroke="#140b05" strokeWidth="1.5" />
              {t.active && <circle r="15" fill="none" stroke="#fff3dc" strokeWidth="1.5" strokeDasharray="3 3" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Remembers, for this visit, whether the player folded the quest card away. */
const QUEST_FOLDED = 'bb-quest-folded';

/**
 * Today's quest: a small parchment card tucked into the bottom-left corner, clear of the hero,
 * the map buttons, the menu bar and Byte. It folds down to a single scroll button.
 */
function QuestScroll({ glow }: { glow?: boolean }) {
  const hydrated = useHydrated();
  const s = useProgress(useShallow(st => ({ activeRoadmapId: st.activeRoadmapId, enrollments: st.enrollments, timeZone: st.timeZone, unlockAll: st.unlockAll, activeTask: st.activeTask })));
  const view = hydrated ? trackView(s) : null;
  const reset = useDailyResetCountdown();
  const [folded, setFolded] = useState(false);
  useEffect(() => { try { setFolded(sessionStorage.getItem(QUEST_FOLDED) === '1'); } catch { /* private mode */ } }, []);
  const fold = (f: boolean) => { setFolded(f); try { sessionStorage.setItem(QUEST_FOLDED, f ? '1' : '0'); } catch { /* private mode */ } };
  if (!view) return null;
  const lang = languageInfo(view.roadmap.language);
  const levelName = LEVELS.find(l => l.id === view.roadmap.level)?.name;
  const resuming = !!s.activeTask && s.activeTask.taskId === view.nextTask?.id;
  const open = !!view.day && !view.finished;
  // On the tour's quest step the card must show, so the glowing button can be found.
  const isFolded = folded && !glow;

  if (isFolded) {
    return (
      <motion.button key="folded" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={() => fold(false)}
        aria-label="Show today’s quest" className="parchment flex items-center gap-2 !rounded-2xl px-3 py-2 font-game text-sm text-[#3b2412] shadow-[0_3px_0_#140b05]">
        <span aria-hidden className="text-lg">📜</span>
        <span>Quest</span>
        {open && <span className="rounded-full bg-[#3b2412]/15 px-1.5 text-xs">{view.done}/{view.total}</span>}
      </motion.button>
    );
  }

  return (
    <motion.section key="card" aria-label="Today’s quest" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.2 }}
      className="parchment relative w-full max-w-[22rem] !rounded-2xl px-3.5 pb-3 pt-3 sm:w-[22rem]">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="ink-soft flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
            <span aria-hidden className="grid h-4 w-4 place-items-center rounded border border-black/40 text-[7px] text-black" style={{ background: lang.color }}>{lang.glyph}</span>
            <span className="truncate">Today’s quest · {lang.name} {levelName}</span>
          </p>
          {view.finished ? (
            <><h2 className="mt-0.5 truncate text-lg leading-tight">Track complete!</h2><p className="ink-soft truncate text-xs">Pick a new district on the island.</p></>
          ) : view.day ? (
            <>
              <h2 className="mt-0.5 truncate text-lg leading-tight">Day {view.day.dayIndex}: {view.day.title}</h2>
              <p className="ink-soft truncate text-xs">{view.done} of {view.total} done{view.nextTask ? ` · next: ${view.nextTask.title}` : ''}</p>
              <div aria-hidden className="mt-1.5 flex gap-1">
                {view.day.tasks.map((t, i) => <span key={t.id} className={`h-1.5 flex-1 rounded-full border border-black/25 ${i < view.done ? 'bg-moss' : 'bg-black/10'}`} />)}
              </div>
            </>
          ) : (
            <><h2 className="mt-0.5 truncate text-lg leading-tight">All clear for today</h2><p className="ink-soft truncate text-xs">Next house in <span className="font-mono">{reset.label}</span></p></>
          )}
        </div>
        {open ? (
          <Link href="/play/today/" aria-label={resuming ? 'Continue the quest' : 'Start today’s quest'} className={`${glow ? 'tour-glow ' : ''}seal h-14 w-14 shrink-0 text-center text-sm leading-tight ${view.nextTask?.kind === 'boss' ? '!bg-[radial-gradient(circle_at_35%_30%,#ff8a5a,#d0331c_52%,#6d1206)]' : ''}`}>
            {resuming ? 'Go on' : view.nextTask?.kind === 'boss' ? 'Fight!' : 'Enter'}
          </Link>
        ) : (
          <Link href="/compiler/" className="seal h-14 w-14 shrink-0 text-center text-[11px] leading-tight">Work­shop</Link>
        )}
      </div>
      {!glow && (
        <button onClick={() => fold(true)} aria-label="Fold the quest card away"
          className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-[#3b2614] bg-[#e5c992] text-xs font-bold leading-none text-[#3b2614] shadow-[0_2px_0_#140b05] hover:brightness-105">–</button>
      )}
    </motion.section>
  );
}

// ─────────────────────── Popups ───────────────────────

function Scroll({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  useEffect(() => { overlayOpened(); return overlayClosed; }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <motion.section role="dialog" aria-label={label} initial={{ opacity: 0, y: 30, rotate: -1.5, scale: 0.96 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="parchment pointer-events-auto relative max-h-full w-full max-w-md overflow-y-auto p-5 pt-6 lg:p-7">
      <button onClick={onClose} aria-label="Close" className="font-game absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border-2 border-[#3b2614] bg-[#e5c992] text-[#3b2614] hover:brightness-105">✕</button>
      {children}
    </motion.section>
  );
}

function HousePopup({ town, district, house, onClose }: { town: VillageTown; district: VillageDistrict; house: VillageHouse; onClose: () => void }) {
  const enroll = useProgress(s => s.enroll);
  const s = useProgress(useShallow(st => ({ activeRoadmapId: st.activeRoadmapId, enrollments: st.enrollments, timeZone: st.timeZone, unlockAll: st.unlockAll })));
  const roadmap = getRoadmap(district.roadmapId)!;
  const day = roadmap.days.find(d => d.id === house.id)!;
  const enr = s.enrollments[district.roadmapId];
  const doneTasks = new Set(enr?.completedTaskIds ?? []);
  const view = trackView(s);
  const playable = district.active && view?.day?.id === house.id;
  return (
    <Scroll label={`Day ${house.dayIndex}`} onClose={onClose}>
      <p className="ink-soft text-xs font-bold uppercase tracking-widest">{town.name} · {district.levelName}</p>
      <h2 className="mt-1 text-3xl">{house.isBoss ? 'Boss · ' : ''}Day {house.dayIndex}: {house.title}</h2>
      <ul className="mt-4 grid gap-1.5">
        {day.tasks.map(t => {
          const done = doneTasks.has(t.id);
          return (
            <li key={t.id} className="flex items-center gap-3 rounded-xl border border-[#3b2614]/25 bg-white/35 px-3 py-2 text-sm">
              <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border border-black/40 text-xs font-bold ${done ? 'bg-moss text-white' : 'bg-black/10'}`}>{done ? '✓' : ''}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{t.title}</span>
              <span className="ink-soft shrink-0 text-xs">{KIND_LABEL[t.kind]} · {t.xpReward} XP</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="ink-soft text-sm">
          {house.state === 'done' ? 'Cleared. Nice work.' : playable ? 'Open now.' : !district.enrolled ? 'You haven’t started this district.' : !district.active ? 'This is another of your tracks.' : 'Clear the houses before it first. One a day.'}
        </p>
        {playable ? (
          <Link href="/play/today/" className="seal h-16 w-16 shrink-0 text-sm">{house.isBoss ? 'Fight' : 'Enter'}</Link>
        ) : !district.active ? (
          <button onClick={() => { enroll(district.roadmapId); onClose(); }} className="btn-quest btn-tang !w-auto !px-5 !text-sm">{district.enrolled ? 'Switch here' : 'Start here'}</button>
        ) : null}
      </div>
    </Scroll>
  );
}

/** A reward hero was just earned (a boss beaten, a track finished). */
function RewardPopup({ id, onClose }: { id: string; onClose: () => void }) {
  const it = shopItem(id)!;
  const wear = useProgress(s => s.wear);
  const accent = useSettings(s => s.accent);
  const accentHex = ACCENTS.find(a => a.id === accent)?.hex ?? '#b8f03a';
  return (
    <Scroll label="New hero unlocked" onClose={onClose}>
      <span className="sticker">New hero unlocked!</span>
      <div className="mt-3 flex items-center gap-4">
        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border-[3px] border-[#3b2614] bg-[#fff6e0]"><CharacterIcon id={id} size={80} accent={accentHex} /></span>
        <div className="min-w-0">
          <h2 className="text-3xl leading-tight">{it.name}</h2>
          <p className="ink-soft mt-1 text-sm">{it.blurb}</p>
          {it.reward && <p className="mt-1 text-xs font-bold">You earned it: {REWARD_TEXT[it.reward]}.</p>}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button onClick={() => { wear(id); haptic('success'); onClose(); }} className="btn-quest btn-tang !w-auto !px-5">Play as {it.name}</button>
        <button onClick={onClose} className="btn-quest btn-ghost !w-auto !px-5">Later</button>
      </div>
    </Scroll>
  );
}

function TownPopup({ town, current, onClose, onPick, onSail }: { town: VillageTown; current: string | null; onClose: () => void; onPick: (roadmapId: string) => void; onSail: (to: string) => void }) {
  const enroll = useProgress(s => s.enroll);
  const setIsland = useProgress(s => s.setIsland);
  const away = current !== town.id;
  return (
    <Scroll label={town.name} onClose={onClose}>
      <span className="sticker">{away ? 'Island' : 'You are here'}</span>
      <h2 className="mt-2 text-3xl">{town.name}</h2>
      {away ? (
        <div className="mt-3 flex flex-col gap-2 rounded-xl border-2 border-[#3b2614]/30 bg-white/40 p-3 sm:flex-row sm:items-center">
          <p className="ink-soft min-w-0 flex-1 text-sm">How do you want to travel?</p>
          <button onClick={() => { onSail(town.id); }} className="btn-quest btn-pink !w-auto !px-4 !py-2 !text-sm"><Ship size={22} /> Sail there</button>
          <button onClick={() => { setIsland(town.id); haptic('success'); }} className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm">Go now</button>
        </div>
      ) : null}
      <p className="ink-soft mt-3 text-sm">Each district is a level. Pick where to quest.</p>
      <ul className="mt-4 grid gap-2">
        {LEVELS.map(level => {
          const d = town.districts.find(x => x.levelName === level.name);
          const cleared = d ? d.houses.filter(h => h.state === 'done').length : 0;
          return (
            <li key={level.id} className={`flex items-center gap-3 rounded-xl border border-[#3b2614]/25 px-3 py-2.5 ${d ? 'bg-white/35' : 'bg-black/5 opacity-60'}`}>
              <div className="min-w-0 flex-1">
                <p className="font-game text-lg leading-tight">{level.name}</p>
                <p className="ink-soft text-xs">{d ? `${cleared}/${d.houses.length} houses${d.active ? ' · you are here' : d.enrolled ? ' · started' : ''}` : 'Coming soon'}</p>
              </div>
              {d && (d.active
                ? <button onClick={() => onPick(d.roadmapId)} className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm">Look</button>
                : <button onClick={() => { enroll(d.roadmapId); setIsland(town.id); onPick(d.roadmapId); }} className="btn-quest btn-tang !w-auto !px-4 !py-2 !text-sm">{d.enrolled ? 'Switch' : 'Start'}</button>)}
            </li>
          );
        })}
      </ul>
    </Scroll>
  );
}

// ─────────────────────── Page ───────────────────────

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const towns = useVillageTowns();
  const activeRoadmapId = useProgress(s => s.activeRoadmapId);
  const authLoading = useAuth(a => a.status === 'loading');
  const syncReady = useSync(x => x.ready);

  // First visit (or after a reset): choose a language and level first.
  useEffect(() => { if (hydrated && !authLoading && syncReady && !activeRoadmapId) router.replace('/start/'); }, [hydrated, authLoading, syncReady, activeRoadmapId, router]);

  const [focus, setFocus] = useState<VillageFocus>({ kind: 'world' });
  const [picked, setPicked] = useState<{ town: VillageTown; district: VillageDistrict; house: VillageHouse } | null>(null);
  const [townOpen, setTownOpen] = useState<VillageTown | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  // Reward heroes: grant any already earned (older saves), then announce new ones once.
  const grantRewards = useProgress(s => s.grantRewards);
  useEffect(() => { if (hydrated) grantRewards(); }, [hydrated, grantRewards]);
  const ownedItems = useProgress(s => s.shop);
  const seenRewards = useSettings(s => s.seenRewards) ?? [];
  const setSettings = useSettings(s => s.set);
  const newReward = hydrated ? SHOP.find(i => i.reward && (ownedItems ?? []).includes(i.id) && !seenRewards.includes(i.id))?.id ?? null : null;
  const dismissReward = () => { if (newReward) setSettings({ seenRewards: [...seenRewards, newReward] }); };
  const tourStep = useTourStep();
  const glow = tourTarget(tourStep);
  const touring = tourStep !== null && tourStep < TOUR.done;
  const openShop = () => {
    setPicked(null); setTownOpen(null); setShopOpen(true);
    if (tourStep === TOUR.shop) setTourStep(TOUR.sail);
  };

  // Fly to the player's district once progress has loaded (and whenever they switch track).
  useEffect(() => { if (hydrated && activeRoadmapId) setFocus({ kind: 'district', roadmapId: activeRoadmapId }); }, [hydrated, activeRoadmapId]);

  // Keep an open popup in sync with live progress.
  const livePicked = useMemo(() => {
    if (!picked) return null;
    const town = towns.find(t => t.id === picked.town.id);
    const district = town?.districts.find(d => d.roadmapId === picked.district.roadmapId);
    const house = district?.houses.find(h => h.id === picked.house.id);
    return town && district && house ? { town, district, house } : null;
  }, [picked, towns]);

  // Where the hero is: the island they last travelled to, else their track's island.
  const storedIsland = useProgress(s => s.island);
  const setIsland = useProgress(s => s.setIsland);
  const trackIsland = towns.find(t => t.active)?.id ?? null;
  const currentIsland = storedIsland ?? trackIsland;
  // Opening the village (or switching track) brings the hero home to the track's island, where the
  // camera is looking. Otherwise a hero left on another island after a voyage is nowhere to be seen.
  useEffect(() => {
    if (hydrated && trackIsland && storedIsland !== trackIsland && useVoyage.getState().phase === 'idle') setIsland(trackIsland);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, activeRoadmapId, trackIsland]);
  const heroName = useHeroName();
  const accent = useSettings(s => s.accent);
  const heroColor = ACCENTS.find(a => a.id === accent)?.hex ?? '#b8f03a';

  // Voyages: walk to the dock, unlock the boat, sail, land.
  const phase = useVoyage(s => s.phase);
  const begin = useVoyage(s => s.begin);
  const voyaging = phase !== 'idle';
  const startVoyage = (dest: string | null) => {
    if (!currentIsland) return;
    if (tourStep === TOUR.sail) setTourStep(TOUR.done);
    setPicked(null); setTownOpen(null); setShopOpen(false);
    begin(dest && dest !== currentIsland ? dest : null, langForIsland(trackIsland ?? currentIsland));
    setFocus({ kind: 'dock', townId: currentIsland });
    haptic('tap');
  };
  const ashore = (id: string) => {
    setIsland(id);
    const t = towns.find(x => x.id === id);
    if (t) { setTownOpen(t); setFocus({ kind: 'town', townId: id }); }
  };
  const islandName = (id: string | null) => towns.find(t => t.id === id)?.name ?? 'the island';

  // While the player looks at the map, quietly download their language's runtime (Python is
  // ~10 MB), so the first lesson's Run button answers straight away. Skipped on data-saver.
  useEffect(() => {
    if (!hydrated || !activeRoadmapId) return;
    const lang = getRoadmap(activeRoadmapId)?.language;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!lang || conn?.saveData) return;
    const id = setTimeout(() => { import('@/game/run').then(m => m.warmUp(lang)).catch(() => {}); }, 2500);
    return () => clearTimeout(id);
  }, [hydrated, activeRoadmapId]);

  // A short hint about moving the map, shown for a few seconds after the village opens.
  const [hint, setHint] = useState(true);
  useEffect(() => { const id = setTimeout(() => setHint(false), 7000); return () => clearTimeout(id); }, []);

  const worldView = focus.kind === 'world';
  const toggleWorld = () => setFocus(worldView && activeRoadmapId ? { kind: 'district', roadmapId: activeRoadmapId } : { kind: 'world' });
  const openTown = (t: VillageTown) => { if (voyaging) return; setPicked(null); setShopOpen(false); setTownOpen(t); setFocus({ kind: 'town', townId: t.id }); };

  return (
    <div className="fixed inset-0">
      <VillageScene
        className="absolute inset-0"
        towns={towns} focus={focus}
        selected={livePicked ? { roadmapId: livePicked.district.roadmapId, houseId: livePicked.house.id } : null}
        onHouse={(town, district, house) => { if (voyaging) return; setTownOpen(null); setShopOpen(false); setPicked({ town, district, house }); }}
        onTown={openTown}
        onWorkshop={() => { if (!voyaging) router.push('/compiler/'); }}
        onCivic={kind => {
          if (voyaging) return;
          if (kind === 'shop') openShop();
          else if (kind === 'library') router.push('/library/');
          else if (kind === 'hall') router.push('/profile/');
          else if (kind === 'lab') useAssistant.getState().setOpen(true);
          else startVoyage(null);
        }}
        hero={hydrated && currentIsland ? { island: currentIsland, name: heroName, color: heroColor, onBoat: () => startVoyage(null) } : undefined}
      />
      <VoyageHud heroName={heroName} islandName={islandName} onAshore={ashore} />

      {/* Pop-ups (shop, a house, an island): centred over the map, clear of the top buttons and the menu bar. */}
      <AnimatePresence>
        {(shopOpen || livePicked || townOpen || (newReward && !voyaging)) && (
          <motion.div key="popup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[55] flex items-center justify-center px-3 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))]">
            <button aria-hidden tabIndex={-1} onClick={() => { setShopOpen(false); setPicked(null); setTownOpen(null); if (!shopOpen && !livePicked && !townOpen) dismissReward(); }} className="absolute inset-0 cursor-default bg-black/35" />
            <AnimatePresence mode="wait">
              {shopOpen ? (
                <Shop key="shop" onClose={() => setShopOpen(false)} />
              ) : livePicked ? (
                <HousePopup key={`h-${livePicked.house.id}`} {...livePicked} onClose={() => setPicked(null)} />
              ) : townOpen ? (
                <TownPopup key={`t-${townOpen.id}`} town={towns.find(t => t.id === townOpen.id) ?? townOpen} current={currentIsland} onClose={() => setTownOpen(null)} onSail={to => startVoyage(to)}
                  onPick={roadmapId => { setTownOpen(null); setFocus({ kind: 'district', roadmapId }); }} />
              ) : newReward ? (
                <RewardPopup key={`r-${newReward}`} id={newReward} onClose={dismissReward} />
              ) : null}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-0 z-50 flex flex-col p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5 lg:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="pointer-events-auto min-w-0"><PlayerCard compact={voyaging} /></div>
          <div className="pointer-events-auto flex shrink-0 items-start gap-4">
            {!voyaging && <MapButtons onWorld={toggleWorld} worldView={worldView} onSail={() => startVoyage(null)} onShop={openShop} glow={glow === 'shop' || glow === 'sail' ? glow : null} />}
            {!voyaging && <Minimap towns={towns} onTown={openTown} onWorld={() => setFocus({ kind: 'world' })} />}
          </div>
        </div>

        {/* Fills the space under the top buttons; tall cards scroll inside it instead of running under the menu bar. */}
        <div className={`flex min-h-0 flex-1 flex-col items-center justify-end gap-4 pb-28 pt-3 ${voyaging ? 'hidden' : ''}`}>
          <AnimatePresence>
            {hint && !touring && (
              <motion.p key="hint" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="hud-chip font-game !px-4 text-center text-sm"><span className="hidden lg:inline">Arrow keys or tap to walk</span><span className="lg:hidden">Tap to walk</span> · drag to look around · pinch to zoom</motion.p>
            )}
          </AnimatePresence>
          <Tour name={heroName} hidden={shopOpen || !!livePicked || !!townOpen} />
          {/* During the tour only the step's own card shows, except on the quest step. */}
          {(!touring || tourStep === TOUR.quest) && (
            <div className="flex w-full justify-start"><div className="pointer-events-auto min-w-0 max-w-full"><QuestScroll glow={glow === 'quest'} /></div></div>
          )}
        </div>
      </div>
    </div>
  );
}
