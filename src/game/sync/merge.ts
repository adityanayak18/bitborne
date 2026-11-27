/**
 * Cloud sync: which parts of progress travel with the account, and how two copies combine.
 *
 * Progress lives in two places: this device and the user's Firestore document. They can
 * drift apart (a guest plays, then signs in; two phones play offline). `mergeProgress` folds
 * them together so NOTHING earned is lost:
 *
 *   • sets (finished tasks and days, achievements) → union
 *   • totals (XP, counters, per-day stats)          → the larger value
 *   • streak                                        → the one that was active most recently
 *   • settings (reminders)                          → the account's copy, if it has one
 *
 * Merging is idempotent and order-independent (merge(a, b) equals merge(b, a) apart from
 * settings and the active track), so applying it repeatedly converges and can't loop.
 *
 * Pure and dependency-free so `npm test` can run it under plain Node.
 */
import type { DayKey, Language, NotificationPrefs, StreakState } from '../engine.ts';

export interface SyncedEnrollment {
  roadmapId: string;
  startedOn: DayKey;
  completedDayIds: string[];
  completedTaskIds: string[];
  completedAt?: string;
}

export interface DailyRow { minutes: number; tasks: number; xp: number }

/** The slice of progress that is saved to the account. Device-only state (the running task, timezone, testing switches) stays out. */
export interface SyncedProgress {
  xp: number;
  languageXp: Partial<Record<Language, number>>;
  streak: StreakState;
  enrollments: Record<string, SyncedEnrollment>;
  activeRoadmapId: string | null;
  daily: Record<DayKey, DailyRow>;
  ownedAchievements: string[];
  counters: { tasksCompleted: number; bossesDefeated: number; roadmapsCompleted: number };
  notifPrefs: NotificationPrefs;
  gold: number;
  /** Items bought at the trading post: a set that only grows. */
  shop?: string[];
  /** What the hero wears (hat, sail, pet). */
  wearing?: { character?: string; hat?: string; sail?: string; pet?: string };
}

export const SYNC_KEYS = ['xp', 'languageXp', 'streak', 'enrollments', 'activeRoadmapId', 'daily', 'ownedAchievements', 'counters', 'notifPrefs', 'gold', 'shop', 'wearing'] as const;

/** Picks the synced fields out of the full store state. */
export function pickSynced(s: SyncedProgress): SyncedProgress {
  return {
    xp: s.xp, languageXp: s.languageXp, streak: s.streak, enrollments: s.enrollments, activeRoadmapId: s.activeRoadmapId,
    daily: s.daily, ownedAchievements: s.ownedAchievements, counters: s.counters, notifPrefs: s.notifPrefs, gold: num(s.gold),
    shop: Array.isArray(s.shop) ? s.shop : [], ...(s.wearing ? { wearing: s.wearing } : {}),
  };
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const union = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])].sort();
const minStr = (a?: string, b?: string) => (!a ? b : !b ? a : a < b ? a : b);

function mergeEnrollment(a: SyncedEnrollment | undefined, b: SyncedEnrollment | undefined): SyncedEnrollment {
  if (!a) return b!;
  if (!b) return a;
  const merged: SyncedEnrollment = {
    roadmapId: a.roadmapId,
    startedOn: minStr(a.startedOn, b.startedOn)!,
    completedDayIds: union(a.completedDayIds, b.completedDayIds),
    completedTaskIds: union(a.completedTaskIds, b.completedTaskIds),
  };
  const done = minStr(a.completedAt, b.completedAt);
  if (done) merged.completedAt = done;
  return merged;
}

/** The streak whose last active day is most recent; ties go to the longer one. Best streak is the max of both. */
function mergeStreak(a: StreakState, b: StreakState): StreakState {
  const la = a.lastDay ?? '', lb = b.lastDay ?? '';
  const win = la > lb ? a : lb > la ? b : a.current >= b.current ? a : b;
  return { ...win, best: Math.max(num(a.best), num(b.best), num(win.current)) };
}

/**
 * Combines this device's progress with the account's. `remote` is null when the account has
 * never synced (a brand-new sign-in): the device's progress is then adopted as-is.
 */
export function mergeProgress(local: SyncedProgress, remote: SyncedProgress | null): SyncedProgress {
  if (!remote) return pickSynced(local);

  const enrollments: Record<string, SyncedEnrollment> = {};
  for (const id of new Set([...Object.keys(local.enrollments ?? {}), ...Object.keys(remote.enrollments ?? {})])) {
    enrollments[id] = mergeEnrollment(local.enrollments?.[id], remote.enrollments?.[id]);
  }

  const daily: Record<DayKey, DailyRow> = {};
  for (const day of new Set([...Object.keys(local.daily ?? {}), ...Object.keys(remote.daily ?? {})])) {
    const a = local.daily?.[day], b = remote.daily?.[day];
    daily[day] = {
      minutes: Math.max(num(a?.minutes), num(b?.minutes)),
      tasks: Math.max(num(a?.tasks), num(b?.tasks)),
      xp: Math.max(num(a?.xp), num(b?.xp)),
    };
  }

  const languageXp: Partial<Record<Language, number>> = {};
  for (const lang of new Set([...Object.keys(local.languageXp ?? {}), ...Object.keys(remote.languageXp ?? {})]) as Set<Language>) {
    languageXp[lang] = Math.max(num(local.languageXp?.[lang]), num(remote.languageXp?.[lang]));
  }

  const activeRoadmapId = local.activeRoadmapId ?? remote.activeRoadmapId ?? null;

  return {
    xp: Math.max(num(local.xp), num(remote.xp)),
    languageXp,
    streak: mergeStreak(local.streak, remote.streak),
    enrollments,
    activeRoadmapId: activeRoadmapId && enrollments[activeRoadmapId] ? activeRoadmapId : Object.keys(enrollments)[0] ?? null,
    daily,
    ownedAchievements: union(local.ownedAchievements, remote.ownedAchievements),
    counters: {
      tasksCompleted: Math.max(num(local.counters?.tasksCompleted), num(remote.counters?.tasksCompleted)),
      bossesDefeated: Math.max(num(local.counters?.bossesDefeated), num(remote.counters?.bossesDefeated)),
      roadmapsCompleted: Math.max(num(local.counters?.roadmapsCompleted), num(remote.counters?.roadmapsCompleted)),
    },
    notifPrefs: remote.notifPrefs ?? local.notifPrefs,
    gold: Math.max(num(local.gold), num(remote.gold)),
    shop: union(local.shop, remote.shop),
    ...(local.wearing ?? remote.wearing ? { wearing: local.wearing ?? remote.wearing } : {}),
  };
}

/** JSON with sorted keys and sorted string arrays, so two equal states always compare equal. */
export function stableKey(v: unknown): string {
  return JSON.stringify(v, (_k, val) => {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      return Object.fromEntries(Object.keys(val).sort().filter(k => val[k] !== undefined).map(k => [k, val[k]]));
    }
    if (Array.isArray(val) && val.every(x => typeof x === 'string')) return [...val].sort();
    return val;
  });
}

/** True when the progress is the untouched starting state: nothing worth syncing or merging. */
export function isEmptyProgress(p: SyncedProgress): boolean {
  return num(p.xp) === 0 && Object.keys(p.enrollments ?? {}).length === 0 && (p.ownedAchievements ?? []).length === 0;
}
