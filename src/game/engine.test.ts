// Run: npm test   (Node 22+, no extra deps)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyStreakActivity, computeTaskXp, daysBetween, effectiveStreak, evaluateNotifications, msUntilLocalMidnight,
  inQuietHours, levelFromXp, localDayKey, localMinuteOfDay, unlockAchievements, xpForLevel, DEFAULT_PREFS,
  type NotificationSnapshot,
} from './engine.ts';

const TZ = 'Asia/Kolkata';

test('local day respects timezone', () => {
  // 20:00 UTC on Nov 11 is 01:30 on Nov 12 in India
  const d = new Date('2026-11-11T20:00:00Z');
  assert.equal(localDayKey(d, TZ), '2026-11-12');
  assert.equal(localDayKey(d, 'America/New_York'), '2026-11-11');
  assert.equal(localMinuteOfDay(d, TZ), 90);
});

test('daysBetween crosses months', () => {
  assert.equal(daysBetween('2026-10-30', '2026-11-02'), 3);
});

test('levels are monotonic and invertible', () => {
  for (let l = 1; l < 50; l++) assert.equal(levelFromXp(xpForLevel(l)), l);
  assert.equal(levelFromXp(xpForLevel(5) - 1), 4);
});

test('streak: extend, freeze save, reset', () => {
  const base = { current: 5, best: 5, lastDay: '2026-11-10', freezes: 1 };
  assert.equal(applyStreakActivity(base, '2026-11-11').event, 'extended');
  const saved = applyStreakActivity(base, '2026-11-12');
  assert.equal(saved.event, 'saved_by_freeze');
  assert.equal(saved.next.freezes, 0);
  assert.equal(saved.next.current, 6);
  assert.equal(applyStreakActivity(base, '2026-11-14').event, 'reset');
  assert.equal(applyStreakActivity(base, '2026-11-10').event, 'unchanged');
  assert.equal(effectiveStreak(base, '2026-11-12'), 5);
  assert.equal(effectiveStreak(base, '2026-11-13'), 0);
});

test('xp: speed bonus and hint penalty floor', () => {
  const task = { id: 't', kind: 'syntax' as const, title: '', xpReward: 100, parSeconds: 60 };
  assert.equal(computeTaskXp(task, 'beginner', 30, 0, 0).total, 125);
  assert.equal(computeTaskXp(task, 'beginner', 90, 10, 0).total, 40); // penalty capped at 60%
  assert.equal(computeTaskXp(task, 'master', 90, 0, 0).total, 200);
});

test('quiet hours wrap past midnight', () => {
  assert.ok(inQuietHours(23 * 60, 22 * 60, 8 * 60));
  assert.ok(inQuietHours(7 * 60, 22 * 60, 8 * 60));
  assert.ok(!inQuietHours(12 * 60, 22 * 60, 8 * 60));
});

const snap = (o: Partial<NotificationSnapshot> = {}): NotificationSnapshot => ({
  timeZone: TZ, prefs: DEFAULT_PREFS,
  streak: { current: 4, best: 4, lastDay: '2026-11-10', freezes: 0 },
  tasksDoneToday: 0, tasksRemainingToday: 3, bossTomorrow: false, sentKeys: new Set(), ...o,
});
const at = (hhmm: string) => new Date(`2026-11-11T${hhmm}:00+05:30`);

test('notifications: streak risk at 20:30 beats study reminder', () => {
  const out = evaluateNotifications(snap(), at('20:30'));
  assert.deepEqual(out.map(n => n.kind), ['streak_risk']);
});

test('notifications: nothing during quiet hours or when disabled', () => {
  assert.equal(evaluateNotifications(snap(), at('23:00')).length, 0);
  assert.equal(evaluateNotifications(snap({ prefs: { ...DEFAULT_PREFS, enabled: false } }), at('20:30')).length, 0);
});

test('notifications: dedupe + daily cap', () => {
  const sent = new Set(['streak_risk:2026-11-11', 'study_reminder:2026-11-11']);
  assert.equal(evaluateNotifications(snap({ sentKeys: sent }), at('20:30')).length, 0);
});

test('notifications: unfinished tasks and boss teaser', () => {
  const started = { current: 4, best: 4, lastDay: '2026-11-11', freezes: 0 };
  assert.deepEqual(evaluateNotifications(snap({ streak: started, tasksDoneToday: 1, tasksRemainingToday: 2 }), at('21:30')).map(n => n.kind), ['unfinished_tasks']);
  assert.deepEqual(evaluateNotifications(snap({ streak: started, tasksDoneToday: 3, tasksRemainingToday: 0, bossTomorrow: true }), at('19:00')).map(n => n.kind), ['boss_teaser']);
});

test('notifications: streak risk and study reminder never both go out in one day', () => {
  // Cron at 20:00 sends streak_risk; 15 minutes later the reminder must stay suppressed.
  const first = evaluateNotifications(snap(), at('20:00'));
  assert.deepEqual(first.map(n => n.kind), ['streak_risk']);
  const later = evaluateNotifications(snap({ sentKeys: new Set(first.map(n => n.dedupeKey)) }), at('20:15'));
  assert.deepEqual(later, []);
  // And the other way round: a 19:00 reminder means no streak-risk push at 20:00.
  const reminded = new Set(['study_reminder:2026-11-11']);
  assert.deepEqual(evaluateNotifications(snap({ sentKeys: reminded }), at('20:00')), []);
});

test('notifications: tasks done on an earlier day do not count as started today', () => {
  // Half a roadmap day done yesterday: nothing done today, so remind, don't say "tasks left".
  const out = evaluateNotifications(snap({ streak: { current: 0, best: 4, lastDay: '2026-11-09', freezes: 0 }, tasksDoneToday: 0, tasksRemainingToday: 2 }), at('21:30'));
  assert.deepEqual(out.map(n => n.kind), ['study_reminder']);
});

test('notifications: streak risk mentions the freeze instead of the streak ending', () => {
  const withFreeze = evaluateNotifications(snap({ streak: { current: 4, best: 4, lastDay: '2026-11-10', freezes: 1 } }), at('20:30'));
  assert.match(withFreeze[0].title, /freeze/);
  // Yesterday already used the only freeze: tonight the streak really ends.
  const used = evaluateNotifications(snap({ streak: { current: 4, best: 4, lastDay: '2026-11-09', freezes: 1 } }), at('20:30'));
  assert.match(used[0].title, /ends at midnight/);
});

test('daily reset countdown is DST-aware', () => {
  const H = 3_600_000;
  // New York falls back on 2026-11-01: from 00:30 EDT, midnight is 24.5 real hours away.
  assert.equal(msUntilLocalMidnight(new Date('2026-11-01T04:30:00Z'), 'America/New_York'), 24.5 * H);
  // Springs forward on 2026-03-08: from 00:30 EST, midnight is 22.5 real hours away.
  assert.equal(msUntilLocalMidnight(new Date('2026-03-08T05:30:00Z'), 'America/New_York'), 22.5 * H);
  // Ordinary day, half-hour zone.
  assert.equal(msUntilLocalMidnight(new Date('2026-11-11T18:00:00Z'), TZ), 30 * 60_000);
});

test('achievement XP that crosses level 10 unlocks level-10 in the same completion', () => {
  // 2,650 XP is level 9; first-run (+10) is not enough, but streak-30 (+300) pushes past 2,700.
  const { unlocked, bonusXp } = unlockAchievements(
    { streak: 30, tasksCompleted: 1, bossesDefeated: 0, roadmapsCompleted: 0 },
    2_650, new Set(['streak-3', 'streak-7']),
  );
  assert.deepEqual(unlocked.map(a => a.id).sort(), ['first-run', 'level-10', 'streak-30']);
  assert.equal(bonusXp, 10 + 300 + 150);
});

test('speedrun counts a 0-second finish', () => {
  const { unlocked } = unlockAchievements(
    { streak: 0, tasksCompleted: 5, bossesDefeated: 0, roadmapsCompleted: 0, lastTaskSeconds: 0, lastTaskPar: 60 },
    0, new Set(['first-run']),
  );
  assert.deepEqual(unlocked.map(a => a.id), ['speedrun']);
});

test('pirates take a fifth of your coins: at least 5, at most 100, never more than you have', async () => {
  const { pirateLoot } = await import('./shop.ts');
  assert.equal(pirateLoot(0), 0);
  assert.equal(pirateLoot(3), 3);      // all of it, when you have less than 5
  assert.equal(pirateLoot(12), 5);     // the minimum
  assert.equal(pirateLoot(80), 16);    // a fifth
  assert.equal(pirateLoot(2000), 100); // the cap
  assert.equal(pirateLoot(-4), 0);
});
