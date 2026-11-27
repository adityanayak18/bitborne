import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import {
  type AchievementDef, type DayKey, type Language, type NotificationIntent, type NotificationPrefs, type Roadmap,
  type RoadmapDay, type StreakState, type Task, type XpBreakdown,
  ACHIEVEMENTS, DEFAULT_PREFS, addDays, applyStreakActivity, computeTaskXp, effectiveStreak,
  evaluateNotifications, isDayUnlocked, levelFromXp, localDayKey, nextPlayableDay, unlockAchievements,
} from './engine';
import { getRoadmap } from './content/catalog.ts';
import type { LessonDay, LessonRoadmap } from './content/types.ts';
import { coinBalance, earnedRewards, FREE, ownsItem, shopItem, taskCoins, type Wearing } from './shop.ts';

/**
 * Client progression store.
 *
 * Design rules:
 *  • Timers are stored as TIMESTAMPS, never as ticking counters. Backgrounding the app,
 *    locking the phone or a killed WebView can't desync them; UI derives remaining time.
 *  • Every rule is delegated to engine.ts, so the server reaches the same verdict.
 *  • Actions take `now` (defaulting to new Date()) so they're trivially testable.
 *  • Enrollments store a roadmap ID, not the roadmap: content always comes from the catalog,
 *    so lessons can be fixed or extended without touching anyone's saved progress.
 */

// ─────────────────────── State shape ───────────────────────

export interface Enrollment {
  roadmapId: string;
  startedOn: DayKey;
  completedDayIds: string[];
  completedTaskIds: string[];
  completedAt?: string;
}

export interface ActiveTask {
  roadmapId: string;
  dayId: string;
  taskId: string;
  startedAt: number;        // epoch ms
  /** Boss fights only: absolute deadline (epoch ms). */
  deadline?: number;
  /** Time spent backgrounded is excluded from scoring. */
  pausedAt?: number;
  pausedMs: number;
  /** Hints taken plus wrong answers: each one trims the XP reward. */
  hintsUsed: number;
}

interface DailyRow { minutes: number; tasks: number; xp: number }

export interface CompletionResult {
  xp: XpBreakdown;
  achievementXp: number;
  leveledUp: { from: number; to: number } | null;
  streakEvent: ReturnType<typeof applyStreakActivity>['event'];
  streak: number;
  dayCleared: boolean;
  roadmapCleared: boolean;
  achievements: AchievementDef[];
  seconds: number;
  /** Coins earned for the shop. */
  coins: number;
}

interface ProgressState {
  timeZone: string;
  xp: number;
  /** XP earned per language: drives the proficiency (spider) chart. */
  languageXp: Partial<Record<Language, number>>;
  streak: StreakState;
  enrollments: Record<string, Enrollment>;
  activeRoadmapId: string | null;
  activeTask: ActiveTask | null;
  daily: Record<DayKey, DailyRow>;
  ownedAchievements: string[];
  /** Achievements waiting to play their pop-up animation. */
  achievementQueue: AchievementDef[];
  counters: { tasksCompleted: number; bossesDefeated: number; roadmapsCompleted: number };
  notifPrefs: NotificationPrefs;
  sentNotificationKeys: string[];
  /** Testing aid: ignore the one-day-per-calendar-day rule. */
  unlockAll: boolean;
  /** Gold coins: earned on voyages (chests, pirates, coins at sea). */
  gold: number;
  /** The island the player's ship is docked at (a language id), or null before the first voyage. */
  island: string | null;
  /** Items bought at the trading post (only ever grows). Coins to spend = gold − their prices. */
  shop: string[];
  /** What the hero wears: hat, boat sail and pet. */
  wearing: Partial<Wearing>;

  // actions
  setTimeZone: (tz: string) => void;
  /** Enroll in a roadmap (or switch back to one already started) and make it the active track. */
  enroll: (roadmapId: string, now?: Date) => void;
  startTask: (taskId: string, now?: Date) => ActiveTask | null;
  pauseTask: (now?: Date) => void;
  resumeTask: (now?: Date) => void;
  /** A hint taken or a wrong answer given. */
  takeHint: () => void;
  completeTask: (now?: Date) => CompletionResult | null;
  failTask: (now?: Date) => void;
  shiftAchievement: () => AchievementDef | undefined;
  checkNotifications: (now?: Date) => NotificationIntent[];
  markNotificationsSent: (keys: string[], now?: Date) => void;
  setNotifPrefs: (p: Partial<NotificationPrefs>) => void;
  setUnlockAll: (on: boolean) => void;
  addGold: (n: number) => void;
  /** Takes up to n gold (never below zero) and returns how much was actually taken. */
  takeGold: (n: number) => number;
  setIsland: (id: string) => void;
  /** Buys an item if there are enough coins (and puts it on). Returns false when it can't. */
  buy: (id: string) => boolean;
  /** Puts on an item the player owns. */
  wear: (id: string) => void;
  /** Adds any reward characters the player has earned (bosses beaten, tracks finished). Returns the new ones. */
  grantRewards: () => string[];
  /** Reconcile with the server's authoritative stats after POST /attempts. */
  reconcile: (server: { xp: number; streak: StreakState; ownedAchievements: string[] }) => void;
  resetProgress: () => void;
}

// ─────────────────────── Storage adapter ───────────────────────

/**
 * On native, iOS may evict WebView localStorage — use Capacitor Preferences instead.
 * Falls back to localStorage on the web (and to a no-op during SSR/static export).
 */
const hybridStorage: StateStorage = {
  async getItem(name) {
    if (typeof window === 'undefined') return null;
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Preferences } = await import('@capacitor/preferences');
      return (await Preferences.get({ key: name })).value;
    }
    return window.localStorage.getItem(name);
  },
  async setItem(name, value) {
    if (typeof window === 'undefined') return;
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Preferences } = await import('@capacitor/preferences');
      await Preferences.set({ key: name, value });
    } else window.localStorage.setItem(name, value);
  },
  async removeItem(name) {
    if (typeof window === 'undefined') return;
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Preferences } = await import('@capacitor/preferences');
      await Preferences.remove({ key: name });
    } else window.localStorage.removeItem(name);
  },
};

// ─────────────────────── Helpers ───────────────────────

const defaultTz = () =>
  typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';

function findTask(roadmap: Roadmap, taskId: string): { day: RoadmapDay; task: Task } | null {
  for (const day of roadmap.days) {
    const task = day.tasks.find(t => t.id === taskId);
    if (task) return { day, task };
  }
  return null;
}

/** Active seconds on the task, excluding time spent paused/backgrounded. */
export function activeSeconds(t: ActiveTask, nowMs: number): number {
  const pausedNow = t.pausedAt ? nowMs - t.pausedAt : 0;
  return Math.max(0, Math.round((nowMs - t.startedAt - t.pausedMs - pausedNow) / 1000));
}

function bumpDaily(daily: Record<DayKey, DailyRow>, day: DayKey, patch: Partial<DailyRow>) {
  const row = daily[day] ?? { minutes: 0, tasks: 0, xp: 0 };
  return {
    ...daily,
    [day]: {
      minutes: row.minutes + (patch.minutes ?? 0),
      tasks: row.tasks + (patch.tasks ?? 0),
      xp: row.xp + (patch.xp ?? 0),
    },
  };
}

/**
 * The enrollment date the unlock rules should see. With "unlock all" on, pretend the
 * player enrolled long enough ago for every day's calendar gate to be open.
 */
const startFor = (enr: Enrollment, roadmap: Roadmap, today: DayKey, unlockAll: boolean): DayKey =>
  unlockAll ? addDays(today, -roadmap.days.length) : enr.startedOn;

const INITIAL = {
  xp: 0,
  languageXp: {} as Partial<Record<Language, number>>,
  streak: { current: 0, best: 0, lastDay: null, freezes: 0 } as StreakState,
  enrollments: {} as Record<string, Enrollment>,
  activeRoadmapId: null as string | null,
  activeTask: null as ActiveTask | null,
  daily: {} as Record<DayKey, DailyRow>,
  ownedAchievements: [] as string[],
  achievementQueue: [] as AchievementDef[],
  counters: { tasksCompleted: 0, bossesDefeated: 0, roadmapsCompleted: 0 },
  sentNotificationKeys: [] as string[],
  gold: 0,
  island: null as string | null,
  shop: [] as string[],
  wearing: { ...FREE } as Wearing,
};

// ─────────────────────── Store ───────────────────────

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      timeZone: defaultTz(),
      ...INITIAL,
      notifPrefs: DEFAULT_PREFS,
      unlockAll: false,

      setTimeZone: tz => set({ timeZone: tz }),

      enroll: (roadmapId, now = new Date()) => {
        const s = get();
        if (!getRoadmap(roadmapId)) return;
        if (s.activeTask && s.activeTask.roadmapId !== roadmapId) get().failTask(now); // leave the other track's task
        if (get().enrollments[roadmapId]) return set({ activeRoadmapId: roadmapId });
        set({
          activeRoadmapId: roadmapId,
          enrollments: {
            ...get().enrollments,
            [roadmapId]: { roadmapId, startedOn: localDayKey(now, s.timeZone), completedDayIds: [], completedTaskIds: [] },
          },
        });
      },

      startTask: (taskId, now = new Date()) => {
        const s = get();
        const enr = s.activeRoadmapId ? s.enrollments[s.activeRoadmapId] : null;
        const roadmap = getRoadmap(enr?.roadmapId);
        if (!enr || !roadmap) return null;
        const hit = findTask(roadmap, taskId);
        if (!hit) return null;

        // Only tasks on the next playable day can be started.
        const today = localDayKey(now, s.timeZone);
        const playable = nextPlayableDay(roadmap, startFor(enr, roadmap, today, s.unlockAll), today, new Set(enr.completedDayIds));
        if (!playable || playable.id !== hit.day.id) return null;

        // Resuming the same task keeps the original clock (no free boss-timer resets).
        if (s.activeTask?.taskId === taskId) return s.activeTask;
        if (s.activeTask) get().failTask(now); // switching tasks: bank the time spent on the old one

        const t0 = now.getTime();
        const active: ActiveTask = {
          roadmapId: roadmap.id, dayId: hit.day.id, taskId,
          startedAt: t0,
          deadline: hit.task.kind === 'boss' && hit.day.bossSeconds ? t0 + hit.day.bossSeconds * 1000 : undefined,
          pausedMs: 0, hintsUsed: 0,
        };
        set({ activeTask: active });
        return active;
      },

      // Boss fights don't pause: the deadline is wall-clock. Practice tasks do.
      pauseTask: (now = new Date()) => {
        const t = get().activeTask;
        if (!t || t.pausedAt || t.deadline) return;
        set({ activeTask: { ...t, pausedAt: now.getTime() } });
      },
      resumeTask: (now = new Date()) => {
        const t = get().activeTask;
        if (!t?.pausedAt) return;
        set({ activeTask: { ...t, pausedMs: t.pausedMs + (now.getTime() - t.pausedAt), pausedAt: undefined } });
      },

      takeHint: () => {
        const t = get().activeTask;
        if (t) set({ activeTask: { ...t, hintsUsed: t.hintsUsed + 1 } });
      },

      completeTask: (now = new Date()) => {
        const s = get();
        const t = s.activeTask;
        if (!t) return null;
        const enr = s.enrollments[t.roadmapId];
        const roadmap = getRoadmap(t.roadmapId);
        const hit = roadmap && findTask(roadmap, t.taskId);
        if (!enr || !roadmap || !hit) return null;

        const nowMs = now.getTime();
        if (t.deadline && nowMs > t.deadline) { get().failTask(now); return null; } // too late, the bug wins

        const today = localDayKey(now, s.timeZone);
        const seconds = activeSeconds(t, nowMs);
        const alreadyDone = enr.completedTaskIds.includes(t.taskId);

        // 1. Streak first, so today's XP gets today's streak bonus.
        //    Replaying a finished task is practice: it earns nothing and doesn't count toward the streak.
        const streakUpd: ReturnType<typeof applyStreakActivity> = alreadyDone
          ? { next: s.streak, event: 'unchanged', freezesSpent: 0 }
          : applyStreakActivity(s.streak, today);

        // 2. XP — once per task.
        const xp = alreadyDone
          ? { base: 0, speed: 0, streak: 0, hintPenalty: 0, total: 0 }
          : computeTaskXp(hit.task, roadmap.level, seconds, t.hintsUsed, streakUpd.next.current);

        // 3. Day / roadmap clearing.
        const completedTaskIds = alreadyDone ? enr.completedTaskIds : [...enr.completedTaskIds, t.taskId];
        const doneSet = new Set(completedTaskIds);
        const dayCleared = hit.day.tasks.every(x => doneSet.has(x.id)) && !enr.completedDayIds.includes(hit.day.id);
        const completedDayIds = dayCleared ? [...enr.completedDayIds, hit.day.id] : enr.completedDayIds;
        const roadmapCleared = dayCleared && completedDayIds.length === roadmap.days.length;

        const counters = {
          tasksCompleted: s.counters.tasksCompleted + (alreadyDone ? 0 : 1),
          bossesDefeated: s.counters.bossesDefeated + (hit.task.kind === 'boss' && !alreadyDone ? 1 : 0),
          roadmapsCompleted: s.counters.roadmapsCompleted + (roadmapCleared ? 1 : 0),
        };

        // 4. Achievements (their XP bonus can itself trigger a level-up, and a level achievement).
        const levelBefore = levelFromXp(s.xp);
        const { unlocked, bonusXp: achievementXp } = alreadyDone
          ? { unlocked: [], bonusXp: 0 }
          : unlockAchievements({
            streak: streakUpd.next.current, ...counters,
            // Speedrunner is for written code: a 5-second quiz answer isn't a speedrun.
            lastTaskSeconds: seconds, lastTaskPar: hit.task.kind === 'syntax' || hit.task.kind === 'challenge' ? hit.task.parSeconds : undefined,
          }, s.xp + xp.total, new Set(s.ownedAchievements));

        // Weekly reward: a streak freeze every 7 days of streak.
        const earnedFreeze = streakUpd.event !== 'unchanged' && streakUpd.next.current % 7 === 0 ? 1 : 0;

        const newXp = s.xp + xp.total + achievementXp;
        const coins = alreadyDone ? 0 : taskCoins(hit.task.kind, dayCleared);
        const levelAfter = levelFromXp(newXp);

        set({
          xp: newXp,
          gold: s.gold + coins,
          languageXp: { ...s.languageXp, [roadmap.language]: (s.languageXp[roadmap.language] ?? 0) + xp.total },
          streak: { ...streakUpd.next, freezes: Math.min(3, streakUpd.next.freezes + earnedFreeze) },
          activeTask: null,
          counters,
          ownedAchievements: [...s.ownedAchievements, ...unlocked.map(a => a.id)],
          achievementQueue: [...s.achievementQueue, ...unlocked],
          daily: bumpDaily(s.daily, today, { minutes: Math.round(seconds / 60), tasks: alreadyDone ? 0 : 1, xp: xp.total + achievementXp }),
          enrollments: {
            ...s.enrollments,
            [roadmap.id]: { ...enr, completedTaskIds, completedDayIds, completedAt: roadmapCleared ? now.toISOString() : enr.completedAt },
          },
        });

        get().grantRewards();
        return {
          xp, achievementXp,
          leveledUp: levelAfter > levelBefore ? { from: levelBefore, to: levelAfter } : null,
          streakEvent: streakUpd.event,
          streak: streakUpd.next.current,
          dayCleared, roadmapCleared,
          achievements: unlocked,
          seconds,
          coins,
        };
      },

      failTask: (now = new Date()) => {
        const s = get();
        const t = s.activeTask;
        if (!t) return;
        // Time still counts toward "time spent coding", even on a loss.
        set({
          activeTask: null,
          daily: bumpDaily(s.daily, localDayKey(now, s.timeZone), { minutes: Math.round(activeSeconds(t, now.getTime()) / 60) }),
        });
      },

      shiftAchievement: () => {
        const [head, ...rest] = get().achievementQueue;
        set({ achievementQueue: rest });
        return head;
      },

      checkNotifications: (now = new Date()) => {
        const s = get();
        const today = localDayKey(now, s.timeZone);
        const enr = s.activeRoadmapId ? s.enrollments[s.activeRoadmapId] : null;
        const roadmap = getRoadmap(enr?.roadmapId);

        // Done = completed during today's calendar day; remaining = left on the current roadmap day.
        const tasksDoneToday = s.daily[today]?.tasks ?? 0;
        let tasksRemainingToday = 0, bossTomorrow = false;
        if (enr && roadmap) {
          const done = new Set(enr.completedDayIds);
          const day = nextPlayableDay(roadmap, startFor(enr, roadmap, today, s.unlockAll), today, done)
            // If today's day is already cleared, look at the one just finished.
            ?? roadmap.days.find(d => d.dayIndex === done.size);
          if (day) {
            tasksRemainingToday = day.tasks.filter(t => !enr.completedTaskIds.includes(t.id)).length;
            bossTomorrow = !!roadmap.days.find(d => d.dayIndex === day.dayIndex + 1)?.isBoss;
          }
        }

        return evaluateNotifications({
          timeZone: s.timeZone,
          prefs: s.notifPrefs,
          streak: s.streak,
          tasksDoneToday,
          tasksRemainingToday,
          bossTomorrow,
          sentKeys: new Set(s.sentNotificationKeys),
        }, now);
      },

      markNotificationsSent: (keys, now = new Date()) => {
        // Keep ~2 weeks of keys so the list doesn't grow forever.
        // Also used to merge keys the server already sent (notification_log), so the two never double up.
        const cutoff = addDays(localDayKey(now, get().timeZone), -14);
        const keep = get().sentNotificationKeys.filter(k => k.slice(-10) >= cutoff);
        set({ sentNotificationKeys: [...new Set([...keep, ...keys])] });
      },

      setNotifPrefs: p => set({ notifPrefs: { ...get().notifPrefs, ...p } }),
      setUnlockAll: on => set({ unlockAll: on }),
      addGold: n => set({ gold: Math.max(0, Math.round(get().gold + n)) }),
      // Only spendable coins can be lost: what was spent at the shop is safe.
      takeGold: n => { const s = get(); const taken = Math.min(coinBalance(s.gold, s.shop), Math.max(0, Math.round(n))); set({ gold: s.gold - taken }); return taken; },
      setIsland: id => set({ island: id }),
      buy: id => {
        const s = get(), it = shopItem(id);
        if (!it) return false;
        if (ownsItem(s.shop, id)) { get().wear(id); return true; }
        if (it.reward) return false; // reward characters are earned, never bought
        if (coinBalance(s.gold, s.shop) < it.price) return false;
        set({ shop: [...s.shop, id], wearing: { ...s.wearing, [it.slot]: id } });
        return true;
      },
      grantRewards: () => {
        const s = get();
        const finishedLevels = Object.values(s.enrollments).filter(e => e.completedAt).map(e => getRoadmap(e.roadmapId)?.level).filter((l): l is NonNullable<typeof l> => !!l);
        const fresh = earnedRewards({ bossesDefeated: s.counters.bossesDefeated, finishedLevels }).filter(id => !s.shop.includes(id));
        if (fresh.length) set({ shop: [...s.shop, ...fresh] });
        return fresh;
      },
      wear: id => {
        const s = get(), it = shopItem(id);
        if (it && ownsItem(s.shop, id)) set({ wearing: { ...s.wearing, [it.slot]: id } });
      },

      reconcile: server => set({ xp: server.xp, streak: server.streak, ownedAchievements: server.ownedAchievements }),

      resetProgress: () => set({ ...INITIAL }),
    }),
    {
      name: 'bitborne-progress',
      version: 4,
      storage: createJSONStorage(() => hybridStorage),
      partialize: s => ({ ...s, achievementQueue: [] }) as unknown as ProgressState, // don't replay pops after reload
      // v1 stored a placeholder roadmap inside each enrollment. Those lessons no longer exist,
      // so keep the player's XP, streak and achievements and let them pick a real track.
      migrate: (persisted, version) => {
        const p = persisted as Partial<ProgressState>;
        const v2 = version < 2 ? { ...p, enrollments: {}, activeRoadmapId: null, activeTask: null, languageXp: {}, unlockAll: false } : p;
        // v3 added gold and the docked island.
        const v3 = version < 3 ? { ...v2, gold: 0, island: null } : v2;
        // v4 added the trading post.
        return version < 4 ? { ...v3, shop: [], wearing: { ...FREE } } : v3;
      },
    },
  ),
);

// ─────────────────────── Hydration ───────────────────────

/**
 * True once the component has mounted AND saved progress has been loaded.
 *
 * Saved progress loads asynchronously (Capacitor Preferences is a native bridge call), so
 * anything that reads or writes progress on startup — auto-enroll, the notification loop,
 * resuming a paused task — must wait for this. Rendering progress before it is true would
 * also mismatch the statically pre-rendered HTML.
 */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (useProgress.persist.hasHydrated()) { setReady(true); return; }
    return useProgress.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready;
}

// ─────────────────────── Selectors ───────────────────────

export const selectLevel = (s: ProgressState) => levelFromXp(s.xp);

export const selectDisplayStreak = (s: ProgressState) =>
  effectiveStreak(s.streak, localDayKey(new Date(), s.timeZone));

export type DayState = 'done' | 'current' | 'locked';

/** Everything the screens need about the active track. Not a store selector: call it in render. */
export function trackView(s: Pick<ProgressState, 'activeRoadmapId' | 'enrollments' | 'timeZone' | 'unlockAll'>, now = new Date()) {
  const enr = s.activeRoadmapId ? s.enrollments[s.activeRoadmapId] : null;
  const roadmap: LessonRoadmap | null = getRoadmap(enr?.roadmapId);
  if (!enr || !roadmap) return null;
  const today = localDayKey(now, s.timeZone);
  const started = startFor(enr, roadmap, today, s.unlockAll);
  const doneDays = new Set(enr.completedDayIds);
  const doneTasks = new Set(enr.completedTaskIds);
  const day = nextPlayableDay(roadmap, started, today, doneDays) as LessonDay | null;
  const nextTask = day?.tasks.find(t => !doneTasks.has(t.id)) ?? null;
  const finished = doneDays.size === roadmap.days.length;
  const dayState = (d: RoadmapDay): DayState =>
    doneDays.has(d.id) ? 'done' : isDayUnlocked(d, started, today, doneDays, roadmap) ? 'current' : 'locked';
  // Why the next day is closed: the previous one isn't cleared, or it opens tomorrow.
  const waitingForTomorrow = !day && !finished;
  return {
    enr, roadmap, day, nextTask, finished, waitingForTomorrow, doneTasks, doneDays, dayState,
    done: day ? day.tasks.filter(t => doneTasks.has(t.id)).length : 0,
    total: day?.tasks.length ?? 0,
    progress: enr.completedTaskIds.length / Math.max(1, roadmap.days.reduce((n, d) => n + d.tasks.length, 0)),
  };
}

export { ACHIEVEMENTS };
