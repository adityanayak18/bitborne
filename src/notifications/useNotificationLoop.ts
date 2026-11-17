'use client';
import { useCallback, useEffect, useState } from 'react';
import { addDays, localDayKey, type NotificationIntent } from '../game/engine';
import { useHydrated, useProgress } from '../game/progressStore';
import { getIdToken } from '../lib/auth';
import { API, fetchSentKeys, reportSentKeys } from './index';

/**
 * Client-side check, run every few minutes while the app is open (and on foreground).
 *
 * The app is in front of the user whenever this runs, so it surfaces the nudge IN the app
 * (returned to the caller as a banner) rather than as an OS notification. The server cron
 * runs the SAME evaluateNotifications() for when the app is closed.
 *
 * To stop the two double-sending, dedupe keys are synced both ways with notification_log
 * when the user is signed in: keys the server already pushed are merged in before deciding,
 * and keys shown here are reported back.
 *
 * Waits for saved progress to load: deciding against the empty default state would show
 * "It's quest time" on every launch after the reminder time, even when today is done.
 */
export function useNotificationLoop(everyMs = 5 * 60_000) {
  const hydrated = useHydrated();
  const [nudge, setNudge] = useState<NotificationIntent | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    let alive = true;
    let running = false;
    const run = async () => {
      if (!alive || running || document.visibilityState !== 'visible') return;
      running = true;
      try {
        const token = API ? await getIdToken() : null;
        if (token) {
          const s = useProgress.getState();
          const since = addDays(localDayKey(new Date(), s.timeZone), -1);
          try { s.markNotificationsSent(await fetchSentKeys(token, since)); } catch { /* offline: use local keys */ }
        }
        if (!alive) return;

        const [top] = useProgress.getState().checkNotifications();
        if (!top) return;
        setNudge(top);
        useProgress.getState().markNotificationsSent([top.dedupeKey]);
        if (token) reportSentKeys(token, [top.dedupeKey]).catch(() => { /* server dedupe is best-effort */ });
      } finally {
        running = false;
      }
    };
    run();
    const id = setInterval(run, everyMs);
    document.addEventListener('visibilitychange', run);
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', run); };
  }, [hydrated, everyMs]);

  const dismiss = useCallback(() => setNudge(null), []);
  return { nudge, dismiss };
}
