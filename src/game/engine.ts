/**
 * Bitborne game engine — PURE functions only.
 *
 * No React, no I/O, no Date.now() inside. Every function takes `now` and a
 * timezone explicitly, so the exact same code runs in three places:
 *   1. the Zustand store (optimistic UI),
 *   2. the API (authoritative write),
 *   3. the notification cron worker.
 */

// ─────────────────────────── Types ───────────────────────────

export type Language = 'python' | 'c' | 'cpp' | 'java' | 'js' | 'html' | 'css';
export type TrackLevel = 'beginner' | 'intermediate' | 'advanced' | 'master';
export type TaskKind = 'blocks' | 'syntax' | 'quiz' | 'debug' | 'challenge' | 'boss';

export interface Task {
  id: string;
  kind: TaskKind;
  title: string;
  xpReward: number;
  /** Finish under this many seconds for a speed bonus. */
  parSeconds?: number;
}

export interface RoadmapDay {
  id: string;
  dayIndex: number; // 1-based
  title: string;
  isBoss: boolean;
  /** Ticking clock for boss fights. */
  bossSeconds?: number;
  tasks: Task[];
}

export interface Roadmap {
  id: string;
  language: Language;
  level: TrackLevel;
  title: string;
  days: RoadmapDay[];
}

export interface StreakState {
  current: number;
  best: number;
  /** Last user-local day (YYYY-MM-DD) that counted toward the streak. */
  lastDay: string | null;
  freezes: number;
}

export type DayKey = string; // 'YYYY-MM-DD' in the user's timezone

// ─────────────────────── Time & dates ───────────────────────

const dayFmtCache = new Map<string, Intl.DateTimeFormat>();
function dayFormatter(timeZone: string) {
  let f = dayFmtCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    dayFmtCache.set(timeZone, f);
  }
  return f;
}

function parts(date: Date, timeZone: string) {
  const out: Record<string, string> = {};
  for (const p of dayFormatter(timeZone).formatToParts(date)) out[p.type] = p.value;
  return out;
}

/** The user's local calendar day, e.g. '2026-11-11'. */
export function localDayKey(date: Date, timeZone: string): DayKey {
  const p = parts(date, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

/** Minutes since the user's local midnight (0–1439). */
export function localMinuteOfDay(date: Date, timeZone: string): number {
  const p = parts(date, timeZone);
  return Number(p.hour) * 60 + Number(p.minute);
}

/** Whole calendar days from a to b (b - a). Timezone-free because keys are already local. */
export function daysBetween(a: DayKey, b: DayKey): number {
  const toUtc = (k: DayKey) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

export function addDays(key: DayKey, n: number): DayKey {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

/** The zone's UTC offset (ms) at a given instant: local wall-clock time minus UTC. */
function utcOffsetMs(date: Date, timeZone: string): number {
  const p = parts(date, timeZone);
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return wall - Math.floor(date.getTime() / 1000) * 1000;
}

/**
 * Milliseconds until the user's next local midnight (the daily reset).
 * DST-safe: a day can be 23 or 25 hours long, so this finds the real instant of
 * tomorrow's 00:00 in the zone instead of assuming 24 hours.
 */
export function msUntilLocalMidnight(now: Date, timeZone: string): number {
  const [y, m, d] = addDays(localDayKey(now, timeZone), 1).split('-').map(Number);
  const wallMidnight = Date.UTC(y, m - 1, d);
  // Two passes: the offset at midnight can differ from the offset now.
  const guess = wallMidnight - utcOffsetMs(now, timeZone);
  const instant = wallMidnight - utcOffsetMs(new Date(guess), timeZone);
  return Math.max(0, instant - now.getTime());
}

// ─────────────────────── XP & levels ───────────────────────

/** Total XP needed to *reach* a level. Gentle curve: L2=100, L5=700, L10=2,700, L20=10,450. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round(25 * (level - 1) * (level + 2));
}

export function levelFromXp(xp: number): number {
  let lvl = 1;
  while (xpForLevel(lvl + 1) <= xp) lvl++;
  return lvl;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const ceil = xpForLevel(level + 1);
  return { level, into: xp - floor, needed: ceil - floor, ratio: (xp - floor) / (ceil - floor) };
}

const LEVEL_MULTIPLIER: Record<TrackLevel, number> = {
  beginner: 1, intermediate: 1.25, advanced: 1.5, master: 2,
};

export interface XpBreakdown { base: number; speed: number; streak: number; hintPenalty: number; total: number }

/** XP for a passed task. Rewards speed and streaks, and lightly taxes hints (never below 40%). */
export function computeTaskXp(
  task: Task, level: TrackLevel, secondsSpent: number, hintsUsed: number, streak: number,
): XpBreakdown {
  const base = Math.round(task.xpReward * LEVEL_MULTIPLIER[level]);
  const speed = task.parSeconds && secondsSpent <= task.parSeconds ? Math.round(base * 0.25) : 0;
  const streak_ = Math.round(base * Math.min(streak, 30) * 0.01); // +1% per streak day, cap +30%
  const hintPenalty = Math.min(Math.round(base * 0.15 * hintsUsed), Math.round(base * 0.6));
  const total = Math.max(1, base + speed + streak_ - hintPenalty);
  return { base, speed, streak: streak_, hintPenalty, total };
}

// ─────────────────────── Streaks ───────────────────────

export interface StreakUpdate {
  next: StreakState;
  /** What happened, so the UI can animate it. */
  event: 'unchanged' | 'started' | 'extended' | 'saved_by_freeze' | 'reset';
  freezesSpent: number;
}

/**
 * Called when the user does their first qualifying activity on `today`.
 * Missed days are covered by freezes when possible (one freeze per missed day).
 */
export function applyStreakActivity(s: StreakState, today: DayKey): StreakUpdate {
  if (s.lastDay === today) return { next: s, event: 'unchanged', freezesSpent: 0 };

  if (!s.lastDay || s.current === 0) {
    const next = { ...s, current: 1, best: Math.max(s.best, 1), lastDay: today };
    return { next, event: 'started', freezesSpent: 0 };
  }

  const gap = daysBetween(s.lastDay, today);
  if (gap < 0) return { next: s, event: 'unchanged', freezesSpent: 0 }; // clock skew guard

  const missed = gap - 1;
  if (missed === 0) {
    const current = s.current + 1;
    return { next: { ...s, current, best: Math.max(s.best, current), lastDay: today }, event: 'extended', freezesSpent: 0 };
  }
  if (missed <= s.freezes) {
    const current = s.current + 1;
    return {
      next: { ...s, current, best: Math.max(s.best, current), lastDay: today, freezes: s.freezes - missed },
      event: 'saved_by_freeze',
      freezesSpent: missed,
    };
  }
  return { next: { ...s, current: 1, lastDay: today }, event: 'reset', freezesSpent: 0 };
}

/** Streak as it should be *displayed* right now, without recording activity. */
export function effectiveStreak(s: StreakState, today: DayKey): number {
  if (!s.lastDay) return 0;
  const gap = daysBetween(s.lastDay, today);
  return gap <= 1 + s.freezes ? s.current : 0;
}

// ─────────────────────── Curriculum flow ───────────────────────

/**
 * Days unlock one per calendar day since enrollment (no binge-skipping ahead),
 * and only once the previous day is cleared.
 */
export function isDayUnlocked(
  day: RoadmapDay, startedOn: DayKey, today: DayKey, completedDayIds: ReadonlySet<string>, roadmap: Roadmap,
): boolean {
  if (day.dayIndex === 1) return true;
  const calendarAllows = daysBetween(startedOn, today) + 1 >= day.dayIndex;
  const prev = roadmap.days.find(d => d.dayIndex === day.dayIndex - 1);
  return calendarAllows && !!prev && completedDayIds.has(prev.id);
}

export function nextPlayableDay(
  roadmap: Roadmap, startedOn: DayKey, today: DayKey, completedDayIds: ReadonlySet<string>,
): RoadmapDay | null {
  return roadmap.days.find(d => !completedDayIds.has(d.id) && isDayUnlocked(d, startedOn, today, completedDayIds, roadmap)) ?? null;
}

// ─────────────────────── Achievements ───────────────────────

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export interface AchievementDef { id: string; title: string; description: string; rarity: Rarity; xpBonus: number; icon: string }

export interface AchievementContext {
  streak: number;
  level: number;
  tasksCompleted: number;
  bossesDefeated: number;
  lastTaskSeconds?: number;
  lastTaskPar?: number;
  roadmapsCompleted: number;
}

export const ACHIEVEMENTS: (AchievementDef & { test: (c: AchievementContext) => boolean })[] = [
  { id: 'first-run',     title: 'Hello, World',    description: 'Complete your first task.',                 rarity: 'common',    xpBonus: 10,  icon: '👋', test: c => c.tasksCompleted >= 1 },
  { id: 'streak-3',      title: 'Warming Up',      description: 'Hold a 3-day streak.',                       rarity: 'common',    xpBonus: 20,  icon: '🔥', test: c => c.streak >= 3 },
  { id: 'streak-7',      title: 'Week Warrior',    description: 'Hold a 7-day streak.',                       rarity: 'rare',      xpBonus: 50,  icon: '⚡', test: c => c.streak >= 7 },
  { id: 'streak-30',     title: 'Unbreakable',     description: 'Hold a 30-day streak.',                      rarity: 'legendary', xpBonus: 300, icon: '💎', test: c => c.streak >= 30 },
  { id: 'boss-1',        title: 'Bug Squasher',    description: 'Defeat your first boss.',                    rarity: 'rare',      xpBonus: 75,  icon: '🪲', test: c => c.bossesDefeated >= 1 },
  { id: 'speedrun',      title: 'Speedrunner',     description: 'Beat a task in under half its par time.',    rarity: 'epic',      xpBonus: 100, icon: '⏱️', test: c => !!c.lastTaskPar && c.lastTaskSeconds !== undefined && c.lastTaskSeconds <= c.lastTaskPar / 2 },
  { id: 'level-10',      title: 'Double Digits',   description: 'Reach level 10.',                            rarity: 'epic',      xpBonus: 150, icon: '🏆', test: c => c.level >= 10 },
  { id: 'roadmap-1',     title: 'Graduate',        description: 'Finish an entire roadmap.',                  rarity: 'legendary', xpBonus: 500, icon: '🎓', test: c => c.roadmapsCompleted >= 1 },
];

export function newlyUnlocked(ctx: AchievementContext, owned: ReadonlySet<string>): AchievementDef[] {
  return ACHIEVEMENTS.filter(a => !owned.has(a.id) && a.test(ctx)).map(({ test: _t, ...def }) => def);
}

/**
 * Unlocks achievements after a task, including ones that only become reachable through
 * another achievement's XP bonus (e.g. a bonus that pushes the player to level 10).
 * `xp` is the player's total XP after the task's own reward.
 */
export function unlockAchievements(
  ctx: Omit<AchievementContext, 'level'>, xp: number, owned: ReadonlySet<string>,
): { unlocked: AchievementDef[]; bonusXp: number } {
  const have = new Set(owned);
  const unlocked: AchievementDef[] = [];
  let bonusXp = 0;
  for (;;) {
    const batch = newlyUnlocked({ ...ctx, level: levelFromXp(xp + bonusXp) }, have);
    if (!batch.length) return { unlocked, bonusXp };
    for (const a of batch) { have.add(a.id); unlocked.push(a); bonusXp += a.xpBonus; }
  }
}

// ─────────────────────── Notifications ───────────────────────

export type NotificationKind = 'streak_risk' | 'unfinished_tasks' | 'study_reminder' | 'boss_teaser';

export interface NotificationPrefs {
  enabled: boolean;
  reminderMinute: number;     // minutes after local midnight
  quietStartMinute: number;
  quietEndMinute: number;
  maxPerDay: number;
  bossTeasers: boolean;
}

/**
 * Deep-link targets. Trailing slashes match `trailingSlash: true` in next.config, so the
 * static export (and Capacitor's file server) resolves them to `<route>/index.html`.
 */
export const ROUTES = { home: '/', today: '/play/today/', map: '/map/' } as const;

export const DEFAULT_PREFS: NotificationPrefs = {
  enabled: true, reminderMinute: 19 * 60, quietStartMinute: 22 * 60, quietEndMinute: 8 * 60, maxPerDay: 2, bossTeasers: true,
};

/** Everything needed to decide — the client builds it from the store, the cron builds it from SQL. */
export interface NotificationSnapshot {
  timeZone: string;
  prefs: NotificationPrefs;
  streak: StreakState;
  /** Tasks completed during the user's local calendar day `today` (daily_activity.tasks_completed). */
  tasksDoneToday: number;
  /** Tasks still open on the roadmap day the user is currently on (0 once today's day is cleared). */
  tasksRemainingToday: number;
  /** Is tomorrow's roadmap day a boss fight? */
  bossTomorrow: boolean;
  /** Dedupe keys already sent (from notification_log or local cache). */
  sentKeys: ReadonlySet<string>;
}

export interface NotificationIntent {
  kind: NotificationKind;
  dedupeKey: string;
  title: string;
  body: string;
  /** Deep link the tap opens. */
  url: string;
  priority: number;
}

export function inQuietHours(minute: number, start: number, end: number): boolean {
  return start <= end ? minute >= start && minute < end : minute >= start || minute < end; // handles wrap past midnight
}

/**
 * Returns the notifications that SHOULD go out right now (already filtered by
 * quiet hours, the daily cap, and dedupe), highest priority first.
 */
export function evaluateNotifications(snap: NotificationSnapshot, now: Date): NotificationIntent[] {
  const { prefs, timeZone } = snap;
  if (!prefs.enabled) return [];

  const minute = localMinuteOfDay(now, timeZone);
  if (inQuietHours(minute, prefs.quietStartMinute, prefs.quietEndMinute)) return [];

  const today = localDayKey(now, timeZone);
  const sentToday = [...snap.sentKeys].filter(k => k.endsWith(`:${today}`)).length;
  let budget = prefs.maxPerDay - sentToday;
  if (budget <= 0) return [];

  const streak = effectiveStreak(snap.streak, today);
  const activeToday = snap.streak.lastDay === today;
  const remaining = Math.max(0, snap.tasksRemainingToday);
  const candidates: NotificationIntent[] = [];

  // 1. Streak at risk — from 20:00 local, a live streak with nothing done today.
  if (streak > 0 && !activeToday && minute >= 20 * 60) {
    // Freezes left after covering the days already missed. If one is left, skipping
    // today costs a freeze rather than the streak, so don't claim the streak ends.
    const missedSoFar = snap.streak.lastDay ? Math.max(0, daysBetween(snap.streak.lastDay, today) - 1) : 0;
    const freezesLeft = snap.streak.freezes - missedSoFar;
    candidates.push({
      kind: 'streak_risk', priority: 100, dedupeKey: `streak_risk:${today}`,
      ...(freezesLeft > 0
        ? { title: `🧊 Your ${streak}-day streak needs a freeze tonight`, body: 'Do one quick task to keep your freeze for later.' }
        : { title: `🔥 Your ${streak}-day streak ends at midnight`, body: 'One quick task keeps it alive. Takes about 3 minutes.' }),
      url: ROUTES.today,
    });
  }

  // 2. Started today but left tasks unfinished — nudge 2h after the reminder time.
  if (snap.tasksDoneToday > 0 && remaining > 0 && minute >= prefs.reminderMinute + 120) {
    candidates.push({
      kind: 'unfinished_tasks', priority: 80, dedupeKey: `unfinished_tasks:${today}`,
      title: `${remaining} task${remaining > 1 ? 's' : ''} left to clear today`,
      body: "You're close. Finish the day for the completion bonus.",
      url: ROUTES.today,
    });
  }

  // 3. Plain study reminder at the user's chosen time, if they haven't started.
  if (!activeToday && snap.tasksDoneToday === 0 && minute >= prefs.reminderMinute) {
    candidates.push({
      kind: 'study_reminder', priority: 60, dedupeKey: `study_reminder:${today}`,
      title: "It's quest time ⚔️",
      body: "Today's lesson is ready.",
      url: ROUTES.today,
    });
  }

  // 4. Boss teaser — the evening before a boss day, only once today is cleared.
  if (prefs.bossTeasers && snap.bossTomorrow && remaining <= 0 && minute >= 18 * 60) {
    candidates.push({
      kind: 'boss_teaser', priority: 40, dedupeKey: `boss_teaser:${today}`,
      title: '👾 A bug monster stirs…',
      body: 'Tomorrow is boss day. Rest up, and bring your debugging skills.',
      url: ROUTES.map,
    });
  }

  // Streak-risk and study reminder say the same thing: at most one of them per day,
  // whether the other went out in this run or an earlier one (cron runs every 15 min).
  const SAME_MESSAGE: Partial<Record<NotificationKind, NotificationKind>> = {
    streak_risk: 'study_reminder', study_reminder: 'streak_risk',
  };
  const out: NotificationIntent[] = [];
  for (const c of candidates.sort((a, b) => b.priority - a.priority)) {
    if (budget <= 0) break;
    if (snap.sentKeys.has(c.dedupeKey)) continue;
    const twin = SAME_MESSAGE[c.kind];
    if (twin && (snap.sentKeys.has(`${twin}:${today}`) || out.some(o => o.kind === twin))) continue;
    out.push(c);
    budget--;
  }
  return out;
}
