'use client';
/**
 * App-wide chrome and background behaviour, mounted once in the root layout:
 * navigation (a sidebar on laptops and desktops, a tab bar on phones), the achievement pop,
 * the in-app reminder banner, auto-pause, notification taps, auth, cloud sync, and the
 * player's look-and-feel settings.
 */
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AchievementHost } from '@/components/achievements/AchievementUnlocked';
import Assistant from '@/components/assistant/Assistant';
import { levelProgress } from '@/game/engine';
import { selectDisplayStreak, selectLevel, useHydrated, useProgress } from '@/game/progressStore';
import { initCloudSync } from '@/game/sync/cloudSync';
import { useAutoPause } from '@/game/useCountdown';
import { initAuth, useAuth } from '@/lib/auth';
import { useApplySettings, useSettings } from '@/lib/settings';
import { initNotificationTaps } from '@/notifications';
import { useNotificationLoop } from '@/notifications/useNotificationLoop';

// Lazy: three.js is only fetched on screens that show the 3D backdrop.
const Backdrop3D = dynamic(() => import('@/components/three/Backdrop3D'), { ssr: false });

export const TABS = [
  { href: '/', label: 'Today', icon: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { href: '/compiler/', label: 'Compiler', icon: 'M8 7 3 12l5 5M16 7l5 5-5 5M13.5 4l-3 16' },
  { href: '/map/', label: 'Map', icon: 'M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20' },
  { href: '/stats/', label: 'Progress', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { href: '/profile/', label: 'Profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
] as const;

const same = (a: string, b: string) => a.replace(/\/$/, '') === b.replace(/\/$/, '');
const Icon = ({ d, className = 'h-6 w-6' }: { d: string; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

/** Phones and tablets: a floating tab bar at the bottom. */
function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <ul className="panel mx-auto flex max-w-lg justify-between rounded-3xl p-1.5">
        {TABS.map(t => {
          const active = same(pathname, t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${active ? 'text-white' : 'text-white/50 hover:text-white/80'}`}>
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl" style={{ background: 'color-mix(in srgb, var(--accent) 22%, transparent)', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--accent) 55%, transparent)' }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <Icon d={t.icon} className="relative h-6 w-6" />
                <span className="relative">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Laptops and desktops: a fixed sidebar with the logo, navigation and the player's stats. */
function SideNav({ pathname }: { pathname: string }) {
  const hydrated = useHydrated();
  const level = useProgress(selectLevel);
  const streak = useProgress(selectDisplayStreak);
  const xp = useProgress(s => s.xp);
  const lp = levelProgress(xp);
  const { status, user } = useAuth();
  return (
    <aside aria-label="Sidebar" className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r-2 border-white/10 bg-[#0c0a08]/80 px-5 py-7 backdrop-blur-xl lg:flex">
      <Link href="/" className="group flex items-center gap-3 px-2">
        <span aria-hidden className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-black font-mono text-lg font-black text-black shadow-[3px_4px_0_0_#000] transition-transform group-hover:-rotate-6" style={{ background: 'var(--accent)' }}>b/</span>
        <span className="text-[1.7rem] font-extrabold tracking-tight">Bit<span className="text-quest-tang">borne</span></span>
      </Link>

      <nav aria-label="Main" className="mt-10">
        <ul className="space-y-1.5">
          {TABS.map(t => {
            const active = same(pathname, t.href) || (t.href !== '/' && pathname.startsWith(t.href));
            return (
              <li key={t.href}>
                <Link href={t.href} aria-current={active ? 'page' : undefined}
                  className={`relative flex items-center gap-4 rounded-2xl px-4 py-3.5 text-[1.05rem] font-bold transition-colors ${active ? 'text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'}`}>
                  {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-2xl" style={{ background: 'color-mix(in srgb, var(--accent) 16%, transparent)', boxShadow: 'inset 0 0 0 2px color-mix(in srgb, var(--accent) 60%, transparent)' }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <Icon d={t.icon} className="relative h-6 w-6" />
                  <span className="relative">{t.label}</span>
                  {t.href === '/compiler/' && <span className="relative ml-auto rounded-full bg-quest-pink px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">New</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-3">
        <div className="panel rounded-3xl p-4">
          <div className="flex items-center justify-between font-mono text-sm font-bold">
            <span className="text-quest-ember">🔥 {hydrated ? streak : '–'} day{streak === 1 ? '' : 's'}</span>
            <span className="text-pink-200">Lv {hydrated ? level : '–'}</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-quest-pink to-quest-tang" initial={{ width: 0 }} animate={{ width: `${hydrated ? Math.round(lp.ratio * 100) : 0}%` }} />
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-white/45">{hydrated ? `${lp.into} / ${lp.needed} XP` : ' '}</p>
        </div>
        {status === 'signedIn' && user ? (
          <Link href="/profile/" className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-white/5">
            <Avatar size={38} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">{user.displayName ?? user.email}</span>
              <span className="block text-xs text-white/45">View profile</span>
            </span>
          </Link>
        ) : status === 'signedOut' ? (
          <Link href="/profile/" className="btn-quest btn-ghost !py-3 text-sm">Sign in to save progress</Link>
        ) : null}
      </div>
    </aside>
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

/** Phones: logo plus the streak and level chips, and the avatar when signed in. Desktops show these in the sidebar. */
export function TopBar() {
  const hydrated = useHydrated();
  const level = useProgress(selectLevel);
  const streak = useProgress(selectDisplayStreak);
  const signedIn = useAuth(s => s.status === 'signedIn');
  return (
    <header className="flex items-center justify-between lg:hidden">
      <p className="text-2xl font-extrabold tracking-tight">Bit<span className="text-quest-tang">borne</span></p>
      <div className="flex items-center gap-2 font-mono text-sm font-bold">
        <span aria-label={`Streak: ${hydrated ? streak : 0} days`} className="rounded-xl bg-quest-ember/15 px-3 py-1.5 text-quest-ember ring-1 ring-quest-ember/30">🔥 {hydrated ? streak : '–'}</span>
        <span aria-label={`Level ${hydrated ? level : 1}`} className="rounded-xl bg-quest-pink/15 px-3 py-1.5 text-pink-200 ring-1 ring-quest-pink/30">Lv {hydrated ? level : '–'}</span>
        {signedIn && <Link href="/profile/" aria-label="Your account"><Avatar /></Link>}
      </div>
    </header>
  );
}

/** A page's main column: phone-width on phones, wide and roomy on desktops. */
export function Page({ children, className = '', wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <main className={`mx-auto flex w-full flex-col gap-5 px-4 py-6 sm:px-6 lg:gap-8 lg:px-12 lg:py-12 ${wide ? 'max-w-[1600px]' : 'max-w-xl lg:max-w-7xl'} ${className}`}>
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

  useEffect(() => { initAuth(); initCloudSync(); initNotificationTaps(path => router.push(path)); }, [router]);

  // Lessons and onboarding are full-screen: no navigation, no reminder banner on top of them.
  const immersive = pathname.startsWith('/play') || pathname.startsWith('/start');
  // The 3D backdrop runs behind the scrolling screens. Home has its own 3D trophy, lessons and the
  // compiler need focus, and calm motion (or the device's reduced-motion setting) turns it off.
  const reduced = useReducedMotion() || motionPref === 'calm';
  const busyScreen = pathname.startsWith('/play') || pathname.startsWith('/dev') || pathname.startsWith('/compiler') || same(pathname, '/');
  const backdrop = !reduced && background === 'full' && !busyScreen;

  return (
    <MotionConfig reducedMotion={motionPref === 'calm' ? 'always' : 'user'}>
      {background !== 'off' && <div aria-hidden className="blobs"><i /><i /><i /></div>}
      {backdrop && <Backdrop3D />}

      <AnimatePresence>
        {nudge && !immersive && (
          <motion.div role="status" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:left-72">
            <div className="panel mx-auto flex max-w-md items-start gap-3 rounded-2xl p-4 ring-1 ring-quest-ember/40">
              <Link href={nudge.url} onClick={dismiss} className="flex-1">
                <p className="font-bold">{nudge.title}</p>
                <p className="mt-0.5 text-sm text-white/70">{nudge.body}</p>
              </Link>
              <button onClick={dismiss} aria-label="Dismiss reminder" className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!immersive && <SideNav pathname={pathname} />}
      <div className={immersive ? '' : 'pb-28 lg:pb-0 lg:pl-72'}>{children}</div>
      {!immersive && <BottomNav pathname={pathname} />}
      {/* Byte is everywhere except onboarding, the compiler (it would cover the editor), the QA page and a running boss fight. */}
      {!pathname.startsWith('/start') && !pathname.startsWith('/dev') && !pathname.startsWith('/compiler') && !bossRunning && <Assistant lifted={!immersive} />}
      <AchievementHost />
    </MotionConfig>
  );
}
