'use client';
/**
 * App-wide chrome and background behaviour, mounted once in the root layout:
 * the game dock (bottom menu on every screen size), the resource HUD, the painted scenery
 * behind inner screens, the achievement pop, the in-app reminder banner, auto-pause,
 * notification taps, auth, cloud sync, and the player's look-and-feel settings.
 */
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AchievementHost } from '@/components/achievements/AchievementUnlocked';
import Assistant, { ByteFace } from '@/components/assistant/Assistant';
import { useAssistant } from '@/assistant/agent';
import { useVoyage } from '@/game/voyage';
import { Anvil, Coin, Flame, Hut, Scroll, Shield, Star } from '@/components/icons';
import SceneryBackdrop from '@/components/SceneryBackdrop';
import { levelProgress } from '@/game/engine';
import { selectDisplayStreak, useHydrated, useProgress } from '@/game/progressStore';
import { coinBalance } from '@/game/shop';
import { initCloudSync } from '@/game/sync/cloudSync';
import { useAutoPause } from '@/game/useCountdown';
import { initAuth, useAuth } from '@/lib/auth';
import { useApplySettings, useSettings } from '@/lib/settings';
import { initNotificationTaps } from '@/notifications';
import { useNotificationLoop } from '@/notifications/useNotificationLoop';
import { swRegistration } from '@/notifications/webPush';
import { initClassSync } from '@/game/classes';

export const TABS = [
  { href: '/', label: 'Village', Icon: Hut },
  { href: '/compiler/', label: 'Workshop', Icon: Anvil },
  { href: '/stats/', label: 'Journal', Icon: Scroll },
  { href: '/profile/', label: 'Profile', Icon: Shield },
] as const;

const same = (a: string, b: string) => a.replace(/\/$/, '') === b.replace(/\/$/, '');

/** The game menu: four chunky buttons on a wooden plank, docked at the bottom of every screen. */
function GameDock({ pathname, byte }: { pathname: string; byte: boolean }) {
  const openByte = useAssistant(s => s.setOpen);
  const voyaging = useVoyage(s => s.phase !== 'idle');
  const withByte = byte && !voyaging;
  // Phones: Byte is a fifth button here instead of floating over the page. Five buttons must fit 320px.
  const item = withByte ? 'w-[min(3.75rem,calc((100vw-3.75rem)/5))] sm:w-24' : 'w-[4.6rem] sm:w-24';
  // At sea the menu slides away below the screen, so the sea ahead and the steering pad have the room.
  // ("Go back home" in the voyage controls ends the trip and brings it back.)
  return (
    <motion.nav aria-label="Main" inert={voyaging} aria-hidden={voyaging || undefined}
      initial={false} animate={{ y: voyaging ? '120%' : '0%' }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <ul className={`panel flex rounded-[1.6rem] p-1.5 sm:gap-2 sm:p-2 ${withByte ? 'gap-1' : 'gap-1.5'}`}>
        {TABS.map(({ href, label, Icon }) => {
          const active = same(pathname, href) || (href !== '/' && pathname.startsWith(href));
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined} className="group relative block outline-none">
                <motion.span whileTap={{ scale: 0.92, y: 2 }} animate={{ y: active ? -6 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                  className={`relative flex ${item} flex-col items-center gap-0.5 rounded-2xl border-[3px] pb-1.5 pt-2 ${active
                    ? 'border-[#140b05] bg-gradient-to-b from-[#ffe08a] to-[#f5b32f] shadow-[0_4px_0_#9a6b10,0_4px_0_3px_#140b05]'
                    : 'border-[#140b05] bg-gradient-to-b from-[#7a5232] to-[#5a3a22] shadow-[0_4px_0_#2a190e,0_4px_0_3px_#140b05] group-hover:from-[#8a6040]'}`}>
                  <span className="pointer-events-none absolute inset-x-1.5 top-1 h-[40%] rounded-xl bg-gradient-to-b from-white/35 to-white/0" />
                  <Icon size={30} className="relative drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] transition-transform group-hover:-rotate-6" />
                  <span className={`font-game relative leading-none tracking-wide sm:text-xs ${withByte ? 'text-[10px]' : 'text-[11px]'} ${active ? 'text-[#3b2614]' : 'text-cream outlined'}`}>{label}</span>
                </motion.span>
                {active && <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#ffd23f]" />}
              </Link>
            </li>
          );
        })}
        {withByte && (
          <li className="sm:hidden">
            <button onClick={() => openByte(true)} aria-label="Chat with Byte, your helper" className="group relative block outline-none">
              <motion.span whileTap={{ scale: 0.92, y: 2 }}
                className={`relative flex ${item} flex-col items-center gap-0.5 rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#ffe58a] to-[#f2c230] pb-1.5 pt-2 shadow-[0_4px_0_#9a6b10,0_4px_0_3px_#140b05]`}>
                <span className="pointer-events-none absolute inset-x-1.5 top-1 h-[40%] rounded-xl bg-gradient-to-b from-white/35 to-white/0" />
                <span className="relative grid h-[30px] place-items-center"><ByteFace size={26} blink /></span>
                <span className="font-game relative text-[10px] leading-none tracking-wide text-[#3b2614]">Byte</span>
              </motion.span>
            </button>
          </li>
        )}
      </ul>
    </motion.nav>
  );
}

/** The signed-in user's photo, or their initial on a sticker if they have no photo. */
export function Avatar({ size = 34 }: { size?: number }) {
  const user = useAuth(s => s.user);
  const [broken, setBroken] = useState(false);
  if (!user) return null;
  const initial = (user.displayName ?? user.email ?? '?').trim().charAt(0).toUpperCase();
  return user.photoUrl && !broken ? (
    // eslint-disable-next-line @next/next/no-img-element -- static export: no image optimiser
    <img src={user.photoUrl} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={() => setBroken(true)}
      className="shrink-0 rounded-xl border-2 border-black object-cover shadow-[2px_3px_0_0_#000]" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-xl border-2 border-black font-extrabold text-black shadow-[2px_3px_0_0_#000]" style={{ width: size, height: size, fontSize: size * 0.45, background: 'var(--accent)' }}>{initial}</span>
  );
}

/**
 * One resource in the HUD, game style: a dark bar with the icon badge overlapping its left end
 * and an outlined number. Optional fill shows progress (the XP bar).
 */
export function Resource({ icon, value, label, fill, tone = '#f5b32f' }: { icon: React.ReactNode; value: string; label: string; fill?: number; tone?: string }) {
  return (
    <span role="img" aria-label={label} className="relative flex h-9 items-center pl-6">
      <span className="relative flex h-7 min-w-[4.5rem] items-center overflow-hidden rounded-r-full rounded-l-md border-2 border-[#140b05] bg-[#24160c] pl-5 pr-3 shadow-[0_3px_0_#000]">
        {fill !== undefined && <motion.span className="absolute inset-y-0 left-0" style={{ background: tone, opacity: 0.85 }} initial={{ width: 0 }} animate={{ width: `${Math.round(fill * 100)}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} />}
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/10" />
        <span className="font-game outlined relative text-sm tracking-wide text-[#fffdf6]">{value}</span>
      </span>
      <span className="absolute left-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center">{icon}</span>
    </span>
  );
}

/** The level badge: a shield with the level number, plus the XP bar. */
export function LevelBadge() {
  const hydrated = useHydrated();
  const xp = useProgress(s => s.xp);
  const lp = levelProgress(xp);
  return <Resource icon={<Star size={34} />} value={hydrated ? `Lv ${lp.level}` : '–'} label={`Level ${lp.level}, ${lp.into} of ${lp.needed} XP`} fill={hydrated ? lp.ratio : 0} tone="#5fae3a" />;
}

/** Level, streak and coins; `coinsOnly` (at sea, where only coins are at stake) leaves just the coins. */
export function Resources({ coinsOnly = false }: { coinsOnly?: boolean }) {
  const hydrated = useHydrated();
  const streak = useProgress(selectDisplayStreak);
  const gold = useProgress(s => coinBalance(s.gold, s.shop ?? []));
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {!coinsOnly && <LevelBadge />}
      {!coinsOnly && <Resource icon={<Flame size={32} />} value={hydrated ? String(streak) : '–'} label={`Streak ${streak} day${streak === 1 ? '' : 's'}`} />}
      <Resource icon={<Coin size={32} />} value={hydrated ? gold.toLocaleString() : '–'} label={`${gold} coin${gold === 1 ? '' : 's'}`} />
    </div>
  );
}

/** Inner screens: the Bitborne crest on the left (back to the village), resources on the right. */
export function TopBar() {
  const signedIn = useAuth(s => s.status === 'signedIn');
  return (
    <header className="flex items-center justify-between gap-3">
      <Link href="/" className="group flex items-center gap-2" aria-label="Back to the village">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#ffe08a] to-[#f5b32f] shadow-[0_3px_0_#9a6b10,0_3px_0_3px_#140b05] transition-transform group-hover:-rotate-6">
          <Hut size={26} />
        </span>
        <span className="font-game outlined hidden text-2xl tracking-wide text-[#fffdf6] sm:inline">Bit<span className="text-quest-tang">borne</span></span>
      </Link>
      <div className="flex items-center gap-2">
        <Resources />
        {signedIn && <Link href="/profile/" aria-label="Your account" className="hidden sm:block"><Avatar size={38} /></Link>}
      </div>
    </header>
  );
}

/** A page's main column, with room at the bottom for the dock. */
export function Page({ children, className = '', wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <main className={`mx-auto flex w-full flex-col gap-5 px-4 pb-32 pt-5 sm:px-6 lg:gap-8 lg:px-10 lg:pt-8 ${wide ? 'max-w-[1600px]' : 'max-w-xl lg:max-w-6xl'} ${className}`}>
      {children}
    </main>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useAutoPause();
  useApplySettings();
  const { nudge, dismiss } = useNotificationLoop();
  const bossRunning = useProgress(st => !!st.activeTask?.deadline);
  const { motion: motionPref, background } = useSettings();

  useEffect(() => { initAuth(); initCloudSync(); initClassSync(); initNotificationTaps(path => router.push(path)); }, [router]);
  // The service worker keeps Python and the app's code on the device (see public/sw.js).
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) swRegistration().catch(() => {});
  }, []);

  // Lessons and onboarding are full-screen: no dock, no reminder banner on top of them.
  const immersive = pathname.startsWith('/play') || pathname.startsWith('/start');
  const village = same(pathname, '/');
  // The painted world sits behind inner screens and lessons; the village and the island picker draw their own 3D world.
  const scenery = !village && !pathname.startsWith('/start') && background !== 'off';
  const byteHere = !immersive && !pathname.startsWith('/dev') && !pathname.startsWith('/compiler') && !bossRunning;

  return (
    <MotionConfig reducedMotion={motionPref === 'calm' ? 'always' : 'user'}>
      {scenery && <SceneryBackdrop animated={motionPref !== 'calm' && background === 'full'} />}

      <AnimatePresence>
        {nudge && !immersive && (
          <motion.div role="status" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <div className="parchment mx-auto flex max-w-md items-start gap-3 p-4">
              <Link href={nudge.url} onClick={dismiss} className="flex-1">
                <p className="font-game text-lg">{nudge.title}</p>
                <p className="ink-soft mt-0.5 text-sm">{nudge.body}</p>
              </Link>
              <button onClick={dismiss} aria-label="Dismiss reminder" className="font-game grid h-8 w-8 place-items-center rounded-full border-2 border-[#3b2614] bg-[#e5c992] text-[#3b2614]">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div>{children}</div>
      {/* Byte is everywhere except full-screen moments, the compiler (it would cover the editor), the QA page and a running boss fight. */}
      {!immersive && <GameDock pathname={pathname} byte={byteHere} />}
      {byteHere && <Assistant lifted high={village} />}
      <AchievementHost />
    </MotionConfig>
  );
}
