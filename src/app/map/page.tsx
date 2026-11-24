'use client';
/**
 * Curriculum map: the active track as a winding path of day nodes.
 * Background layers drift at different speeds as you scroll (parallax), nodes pop in as
 * they enter the screen, and the path fills in behind you as days are cleared.
 */
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Page, TopBar } from '@/components/AppShell';
import BugMonster from '@/components/BugMonster';
import { languageInfo } from '@/game/content/catalog';
import type { LessonDay } from '@/game/content/types';
import { trackView, useHydrated, useProgress, type DayState } from '@/game/progressStore';

const ROW = 132;          // vertical distance between nodes
const SWING = 86;         // how far the path swings left and right
const WIDTH = 320;        // path drawing width (centred)
const xAt = (i: number) => Math.sin(i * 1.15) * SWING;

/** Smooth path through every node centre. */
function pathThrough(count: number): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = WIDTH / 2 + xAt(i), y = ROW / 2 + i * ROW;
    if (i === 0) { d = `M ${x} ${y}`; continue; }
    const px = WIDTH / 2 + xAt(i - 1), py = ROW / 2 + (i - 1) * ROW;
    d += ` C ${px} ${py + ROW / 2}, ${x} ${y - ROW / 2}, ${x} ${y}`;
  }
  return d;
}

const KIND_LABEL: Record<string, string> = {
  blocks: 'Block coding', quiz: 'Quick question', debug: 'Bug hunt', syntax: 'Write code', challenge: 'Challenge', boss: 'Boss fight',
};

/** Decorative code glyphs drifting behind the path. Purely visual. */
function Parallax({ scrollY, color }: { scrollY: MotionValue<number>; color: string }) {
  const far = useTransform(scrollY, [0, 1200], [0, -90]);
  const mid = useTransform(scrollY, [0, 1200], [0, -220]);
  const near = useTransform(scrollY, [0, 1200], [0, -420]);
  const layer = 'pointer-events-none absolute inset-x-0 top-0 select-none font-mono font-bold';
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: far }} className={`${layer} text-[120px] leading-none text-white/[0.035]`}>
        <span className="absolute left-[-10px] top-[60px]">{'{ }'}</span>
        <span className="absolute right-[-20px] top-[520px]">{'</>'}</span>
        <span className="absolute left-[10px] top-[980px]">( )</span>
      </motion.div>
      <motion.div style={{ y: mid }} className={`${layer} text-[44px] leading-none`}>
        <span className="absolute right-[24px] top-[150px] opacity-20" style={{ color }}>;</span>
        <span className="absolute left-[18px] top-[430px] text-quest-pink/25">=&gt;</span>
        <span className="absolute right-[40px] top-[820px] text-quest-tang/20">[ ]</span>
        <span className="absolute left-[30px] top-[1180px] opacity-20" style={{ color }}>#</span>
      </motion.div>
      <motion.div style={{ y: near }} className={layer}>
        {[[40, 240], [270, 380], [90, 700], [300, 940], [60, 1300], [250, 1500]].map(([l, t], i) => (
          <span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/40" style={{ left: l, top: t, boxShadow: '0 0 12px 2px rgba(255,255,255,0.35)' }} />
        ))}
      </motion.div>
    </div>
  );
}

function Node({ day, state, color, selected, onSelect }: { day: LessonDay; state: DayState; color: string; selected: boolean; onSelect: () => void }) {
  const reduced = useReducedMotion();
  const i = day.dayIndex - 1;
  const size = day.isBoss ? 88 : 72;
  const label = `Day ${day.dayIndex}: ${day.title}. ${state === 'done' ? 'Cleared' : state === 'current' ? 'Open' : 'Locked'}`;
  const face = state === 'done' ? '✓' : day.isBoss ? <BugMonster size={state === 'locked' ? 44 : 60} /> : state === 'locked' ? '🔒' : day.dayIndex;
  const bg = state === 'done' ? 'linear-gradient(160deg, #bef264, #65a30d)'
    : state === 'locked' ? 'linear-gradient(160deg, #2a221c, #17120f)'
    : day.isBoss ? 'linear-gradient(160deg, #fb923c, #dc2626)' : `linear-gradient(160deg, ${color}, #ffd23f)`;
  const edge = state === 'done' ? '#3f6212' : state === 'locked' ? '#000000' : day.isBoss ? '#7f1d1d' : '#9a3d00';

  // 3D scroll: each node tips up out of the page as it enters, sits flat mid-screen, and
  // tips away as it leaves, like a card on a rolling drum.
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotateX = useTransform(scrollYProgress, [0, 0.16, 0.86, 1], [58, 0, 0, -58]);
  const scale = useTransform(scrollYProgress, [0, 0.16, 0.86, 1], [0.62, 1, 1, 0.62]);
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.9, 1], [0.25, 1, 1, 0.25]);

  return (
    <li ref={ref} className="absolute left-1/2" style={{ top: i * ROW + ROW / 2, transform: `translate(calc(-50% + ${xAt(i)}px), -50%)` }}>
      <motion.div style={reduced ? undefined : { rotateX, scale, opacity, transformPerspective: 700 }}>
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.6 }}
        transition={{ type: 'spring', stiffness: 320, damping: 16 }} className="relative grid place-items-center"
      >
        {state === 'current' && !reduced && (
          <motion.span aria-hidden className="absolute rounded-full" style={{ width: size, height: size, border: `3px solid ${day.isBoss ? '#fb923c' : color}` }}
            animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
        )}
        <motion.button
          onClick={onSelect} aria-label={label} aria-pressed={selected} whileTap={{ scale: 0.92, y: 4 }}
          className={`relative grid place-items-center rounded-full font-mono text-2xl font-bold outline-none focus-visible:ring-4 focus-visible:ring-white ${state === 'locked' ? 'text-white/40' : 'text-black'}`}
          style={{ width: size, height: size, background: bg, boxShadow: `0 6px 0 ${edge}, 0 14px 28px -8px rgba(0,0,0,0.7)${selected ? ', 0 0 0 4px rgba(255,255,255,0.9)' : ''}` }}
        >
          <span aria-hidden>{face}</span>
        </motion.button>
        <span aria-hidden className={`absolute top-full mt-3 w-36 text-center text-xs font-bold leading-tight ${state === 'locked' ? 'text-white/40' : 'text-white/80'}`}>{day.title}</span>
      </motion.div>
      </motion.div>
    </li>
  );
}

export default function MapPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const s = useProgress(useShallow(st => ({ activeRoadmapId: st.activeRoadmapId, enrollments: st.enrollments, timeZone: st.timeZone, unlockAll: st.unlockAll })));
  const view = hydrated ? trackView(s) : null;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { scrollY } = useScroll();

  useEffect(() => { if (hydrated && !view) router.replace('/start/'); }, [hydrated, view, router]);

  if (!view) return <Page><TopBar /><div className="h-96 animate-pulse rounded-3xl bg-white/5" /></Page>;

  const { roadmap } = view;
  const lang = languageInfo(roadmap.language);
  const days = roadmap.days;
  const selected = days.find(d => d.id === selectedId) ?? null;
  const selectedState = selected ? view.dayState(selected) : null;
  const cleared = view.doneDays.size;
  // The lit part of the path reaches the node the player is on.
  const lit = days.length > 1 ? Math.min(1, cleared / (days.length - 1)) : 1;
  const d = pathThrough(days.length);

  const details = selected && selectedState && (
    <DayDetails day={selected} state={selectedState} color={lang.color} doneTasks={view.doneTasks} cleared={cleared}
      playable={selectedState === 'current' && view.day?.id === selected.id} onClose={() => setSelectedId(null)} />
  );
  const legend: [string, string, string][] = [
    ['✓', 'Cleared', 'linear-gradient(160deg, #bef264, #65a30d)'],
    ['•', 'Open now', `linear-gradient(160deg, ${lang.color}, #ffd23f)`],
    ['🔒', 'Locked', 'linear-gradient(160deg, #2a221c, #17120f)'],
    ['👾', 'Boss fight', 'linear-gradient(160deg, #fb923c, #dc2626)'],
  ];

  return (
    <Page className="relative">
      {!reduced && <Parallax scrollY={scrollY} color={lang.color} />}
      <TopBar />

      <div className="relative lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        {/* Track header (and, on desktops, the selected day's details) */}
        <div className="lg:sticky lg:top-12 lg:self-start">
          <p className="hidden text-sm font-bold uppercase tracking-[0.2em] lg:block" style={{ color: lang.color }}>{lang.name} · Map</p>
          <h1 className="text-3xl font-extrabold tracking-tight lg:mt-2 lg:text-6xl lg:tracking-tighter">{roadmap.title}</h1>
          <p className="mt-1 text-sm text-white/60 lg:mt-4 lg:text-lg">{roadmap.summary}</p>
          <div className="mt-3 flex items-center gap-3 lg:mt-6">
            <div role="progressbar" aria-label="Track progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(view.progress * 100)} className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10 lg:h-4">
              <motion.div className="h-full rounded-full" style={{ background: lang.color }} initial={{ width: 0 }} animate={{ width: `${view.progress * 100}%` }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} />
            </div>
            <span className="font-mono text-xs text-white/60 lg:text-sm">{cleared}/{days.length} days</span>
          </div>

          <div className="mt-8 hidden lg:block">
            <AnimatePresence mode="wait">
              {details || (
                <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="panel rounded-[2rem] p-7">
                  <p className="text-lg font-bold">Pick a day on the path</p>
                  <p className="mt-1 text-white/55">See its tasks, rewards and whether it’s open yet.</p>
                  <ul className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    {legend.map(([icon, label, bg]) => (
                      <li key={label} className="flex items-center gap-3"><span aria-hidden className="grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-black" style={{ background: bg }}>{icon}</span>{label}</li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* The path */}
        <div className="relative mt-6 lg:mt-0" style={{ height: days.length * ROW + 40 }}>
          <svg aria-hidden className="absolute left-1/2 top-0 -translate-x-1/2" width={WIDTH} height={days.length * ROW} viewBox={`0 0 ${WIDTH} ${days.length * ROW}`} fill="none">
            <path d={d} stroke="rgba(255,255,255,0.12)" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 18" />
            <motion.path d={d} stroke={lang.color} strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: lit }} transition={{ duration: reduced ? 0 : 1.2, ease: 'easeOut' }} style={{ filter: `drop-shadow(0 0 8px ${lang.color})` }} />
          </svg>
          <ol aria-label="Days">
            {days.map(day => (
              <Node key={day.id} day={day} state={view.dayState(day)} color={lang.color} selected={day.id === selectedId} onSelect={() => setSelectedId(id => (id === day.id ? null : day.id))} />
            ))}
          </ol>
        </div>
      </div>

      {/* Phones: the day's details slide up from the bottom. */}
      <AnimatePresence>
        {details && (
          <motion.div key={selected!.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed inset-x-0 bottom-24 z-30 px-3 lg:hidden">
            <div className="mx-auto max-w-md">{details}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}

function DayDetails({ day, state, color, doneTasks, cleared, playable, onClose }: {
  day: LessonDay; state: DayState; color: string; doneTasks: Set<string>; cleared: number; playable: boolean; onClose: () => void;
}) {
  return (
    <motion.section key={day.id} aria-label={`Day ${day.dayIndex} details`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
      className="panel rounded-3xl p-5 lg:rounded-[2rem] lg:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: day.isBoss ? '#fb923c' : color }}>Day {day.dayIndex}{day.isBoss ? ' · Boss fight' : ''}</p>
          <h2 className="text-xl font-extrabold lg:text-2xl">{day.title}</h2>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 ring-1 ring-white/10 hover:bg-white/10">✕</button>
      </div>
      <ul className="mt-3 grid gap-1.5 lg:mt-5 lg:gap-2">
        {day.tasks.map(t => {
          const done = doneTasks.has(t.id);
          return (
            <li key={t.id} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm lg:py-3">
              <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? 'text-black' : 'bg-white/10 text-white/50'}`} style={done ? { background: 'var(--accent)' } : undefined}>{done ? '✓' : ''}</span>
              <span className="min-w-0 flex-1 truncate">{t.title}<span className="sr-only">{done ? ' (done)' : ''}</span></span>
              <span className="shrink-0 text-xs text-white/50">{KIND_LABEL[t.kind]} · {t.xpReward} XP</span>
            </li>
          );
        })}
      </ul>
      {playable
        ? <Link href="/play/today/" className={`btn-quest mt-4 lg:mt-6 ${day.isBoss ? 'btn-ember' : ''}`}>{day.isBoss ? '⚔ Fight the boss' : 'Play'}</Link>
        : <p className="mt-3 text-center text-sm text-white/60">
          {state === 'done' ? 'Cleared. Nice work.' : day.dayIndex === cleared + 1 ? 'Unlocks tomorrow. One day at a time.' : 'Clear the days before this one first.'}
        </p>}
    </motion.section>
  );
}
