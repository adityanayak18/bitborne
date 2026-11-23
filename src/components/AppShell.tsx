'use client';
/**
 * App-wide chrome and background behaviour, mounted once in the root layout:
 * bottom navigation, the achievement pop, in-app reminder banner, auto-pause,
 * notification tap handling and the auth listener.
 */
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AchievementHost } from '@/components/achievements/AchievementUnlocked';
import Assistant from '@/components/assistant/Assistant';
import { selectDisplayStreak, selectLevel, useHydrated, useProgress } from '@/game/progressStore';
import { useAutoPause } from '@/game/useCountdown';
import { initCloudSync } from '@/game/sync/cloudSync';
import { initAuth, useAuth } from '@/lib/auth';
import { initNotificationTaps } from '@/notifications';
import { useNotificationLoop } from '@/notifications/useNotificationLoop';

// Lazy: three.js is only fetched on screens that show the 3D backdrop.
const Backdrop3D = dynamic(() => import('@/components/three/Backdrop3D'), { ssr: false });

const TABS = [
  { href: '/', label: 'Today', icon: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { href: '/map/', label: 'Map', icon: 'M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20' },
  { href: '/stats/', label: 'Progress', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { href: '/profile/', label: 'Profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
] as const;

const same = (a: string, b: string) => a.replace(/\/$/, '') === b.replace(/\/$/, '');

function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <ul className="panel mx-auto flex max-w-md justify-between rounded-3xl p-1.5">
        {TABS.map(t => {
          const active = same(pathname, t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${active ? 'text-white' : 'text-white/50 hover:text-white/80'}`}>
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-quest-pink/25 ring-1 ring-quest-pink/50" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <svg aria-hidden viewBox="0 0 24 24" className="relative h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
                <span className="relative">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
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
    <span aria-hidden className="grid shrink-0 place-items-center rounded-xl border-2 border-black bg-quest-lime font-extrabold text-black shadow-[2px_3px_0_0_#000]" style={{ width: size, height: size, fontSize: size * 0.45 }}>{initial}</span>
  );
}

/** Logo plus the streak and level chips, and the avatar when signed in. Shown at the top of every tab. */
export function TopBar() {
  const hydrated = useHydrated();
  const level = useProgress(selectLevel);
  const streak = useProgress(selectDisplayStreak);
  const signedIn = useAuth(s => s.status === 'signedIn');
  return (
    <header className="flex items-center justify-between">
      <p className="text-2xl font-extrabold tracking-tight">Bit<span className="text-quest-tang">borne</span></p>
      <div className="flex items-center gap-2 font-mono text-sm font-bold">
        <span aria-label={`Streak: ${hydrated ? streak : 0} days`} className="rounded-xl bg-quest-ember/15 px-3 py-1.5 text-quest-ember ring-1 ring-quest-ember/30">🔥 {hydrated ? streak : '–'}</span>
        <span aria-label={`Level ${hydrated ? level : 1}`} className="rounded-xl bg-quest-pink/15 px-3 py-1.5 text-pink-200 ring-1 ring-quest-pink/30">Lv {hydrated ? level : '–'}</span>
        {signedIn && <Link href="/profile/" aria-label="Your account"><Avatar /></Link>}
      </div>
    </header>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useAutoPause();
  const { nudge, dismiss } = useNotificationLoop();
  const bossRunning = useProgress(st => !!st.activeTask?.deadline);

  useEffect(() => { initAuth(); initCloudSync(); initNotificationTaps(path => router.push(path)); }, [router]);

  // Lessons and onboarding are full-screen: no tab bar, no reminder banner on top of them.
  const immersive = pathname.startsWith('/play') || pathname.startsWith('/start');
  // The 3D backdrop runs behind the scrolling screens. Home has its own 3D trophy, lessons need
  // focus, and people who ask for reduced motion get the still background only.
  const reduced = useReducedMotion();
  const backdrop = !reduced && !pathname.startsWith('/play') && !pathname.startsWith('/dev') && !same(pathname, '/');

  return (
    <>
      <div aria-hidden className="blobs"><i /><i /><i /></div>
      {backdrop && <Backdrop3D />}

      <AnimatePresence>
        {nudge && !immersive && (
          <motion.div role="status" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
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

      <div className={immersive ? '' : 'pb-28'}>{children}</div>
      {!immersive && <BottomNav pathname={pathname} />}
      {/* Byte is everywhere except onboarding, the QA page and a running boss fight (no help mid-fight). */}
      {!pathname.startsWith('/start') && !pathname.startsWith('/dev') && !bossRunning && <Assistant lifted={!immersive} />}
      <AchievementHost />
    </>
  );
}
