'use client';
import { useEffect, useRef, useState } from 'react';
import { useProgress, activeSeconds, useHydrated } from './progressStore';
import { msUntilLocalMidnight } from './engine';

/**
 * Ticks once per second (aligned to the wall-clock second boundary) and re-syncs
 * instantly when the tab/app returns to the foreground. Pauses while hidden to save battery.
 *
 * Returns 0 until mounted: the page is pre-rendered at build time, so reading the clock
 * during the first render would make the server HTML and the client disagree.
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(Date.now());
      timer = setTimeout(tick, intervalMs - (Date.now() % intervalMs));
    };
    const onVis = () => {
      clearTimeout(timer);
      if (document.visibilityState === 'visible') tick();
    };
    tick();
    document.addEventListener('visibilitychange', onVis);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); };
  }, [intervalMs]);
  return now;
}

export interface Countdown { msLeft: number; seconds: number; label: string; urgent: boolean; expired: boolean }

function toCountdown(msLeft: number, urgentBelowMs: number): Countdown {
  const clamped = Math.max(0, msLeft);
  const total = Math.ceil(clamped / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    msLeft: clamped, seconds: total,
    label: h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`,
    urgent: clamped > 0 && clamped <= urgentBelowMs,
    expired: clamped === 0,
  };
}

/** Time until today's tasks reset (local midnight) — the "daily quest" timer. */
export function useDailyResetCountdown(): Countdown {
  const tz = useProgress(s => s.timeZone);
  const now = useNow();
  if (!now) return { msLeft: 0, seconds: 0, label: '--:--:--', urgent: false, expired: false };
  return toCountdown(msUntilLocalMidnight(new Date(now), tz), 2 * 3600_000);
}

/**
 * Boss-fight clock. Auto-fails the fight when it hits zero.
 * Uses the stored absolute deadline, so reloading or backgrounding can't cheat it.
 */
export function useBossCountdown(onExpire?: () => void): Countdown | null {
  const deadline = useProgress(s => s.activeTask?.deadline);
  const failTask = useProgress(s => s.failTask);
  const now = useNow(deadline ? 250 : 1000); // finer ticks for a smoother final-seconds animation
  const fired = useRef(false);
  const cd = deadline && now ? toCountdown(deadline - now, 60_000) : null;

  useEffect(() => {
    if (!cd?.expired || fired.current) return;
    fired.current = true;
    failTask();
    onExpire?.();
  }, [cd?.expired, failTask, onExpire]);

  useEffect(() => { fired.current = false; }, [deadline]);
  return cd;
}

/** Stopwatch for normal tasks (excludes paused/backgrounded time). */
export function useTaskStopwatch(): number {
  const task = useProgress(s => s.activeTask);
  const now = useNow();
  return task && now ? activeSeconds(task, now) : 0;
}

/**
 * Pause practice tasks when the app goes to the background (web + Capacitor).
 * Mount once near the root.
 *
 * Also syncs once at launch: if the OS killed the app while it was backgrounded, the saved
 * task is still marked paused and no visibilitychange will fire, so resume it here.
 */
export function useAutoPause() {
  const hydrated = useHydrated();
  const pause = useProgress(s => s.pauseTask);
  const resume = useProgress(s => s.resumeTask);
  useEffect(() => {
    if (!hydrated) return;
    const onVis = () => (document.visibilityState === 'hidden' ? pause() : resume());
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [hydrated, pause, resume]);
}
