import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_PREFS } from '../engine.ts';
import { isEmptyProgress, mergeProgress, stableKey, type SyncedProgress } from './merge.ts';

const base = (over: Partial<SyncedProgress> = {}): SyncedProgress => ({
  xp: 0, languageXp: {}, streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
  enrollments: {}, activeRoadmapId: null, daily: {}, ownedAchievements: [],
  counters: { tasksCompleted: 0, bossesDefeated: 0, roadmapsCompleted: 0 }, notifPrefs: DEFAULT_PREFS, gold: 0, shop: [], ...over,
});

const enr = (id: string, tasks: string[], days: string[] = [], startedOn = '2026-11-01') =>
  ({ roadmapId: id, startedOn, completedTaskIds: tasks, completedDayIds: days });

test('first sign-in: an empty account adopts the guest progress', () => {
  const guest = base({ xp: 120, enrollments: { py: enr('py', ['a', 'b']) }, activeRoadmapId: 'py' });
  assert.deepEqual(mergeProgress(guest, null), guest);
});

test('new device: an empty device adopts the account', () => {
  const account = base({ xp: 900, enrollments: { js: enr('js', ['x']) }, activeRoadmapId: 'js', ownedAchievements: ['first'] });
  const m = mergeProgress(base(), account);
  assert.equal(m.xp, 900);
  assert.equal(m.activeRoadmapId, 'js');
  assert.deepEqual(m.ownedAchievements, ['first']);
  assert.deepEqual(m.enrollments.js.completedTaskIds, ['x']);
});

test('two devices: finished tasks, days and achievements are unioned, totals take the max', () => {
  const a = base({ xp: 300, enrollments: { py: enr('py', ['t1', 't2'], ['d1']) }, ownedAchievements: ['first'], counters: { tasksCompleted: 2, bossesDefeated: 0, roadmapsCompleted: 0 } });
  const b = base({ xp: 250, enrollments: { py: enr('py', ['t1', 't3'], [], '2026-10-30'), js: enr('js', ['j1']) }, ownedAchievements: ['night'], counters: { tasksCompleted: 3, bossesDefeated: 1, roadmapsCompleted: 0 } });
  const m = mergeProgress(a, b);
  assert.equal(m.xp, 300);
  assert.deepEqual(m.enrollments.py.completedTaskIds, ['t1', 't2', 't3']);
  assert.deepEqual(m.enrollments.py.completedDayIds, ['d1']);
  assert.equal(m.enrollments.py.startedOn, '2026-10-30');
  assert.ok(m.enrollments.js);
  assert.deepEqual(m.ownedAchievements, ['first', 'night']);
  assert.deepEqual(m.counters, { tasksCompleted: 3, bossesDefeated: 1, roadmapsCompleted: 0 });
});

test('streak: the most recently active copy wins, best streak is kept', () => {
  const old = base({ streak: { current: 12, best: 12, lastDay: '2026-11-10', freezes: 2 } });
  const fresh = base({ streak: { current: 1, best: 3, lastDay: '2026-11-20', freezes: 0 } });
  assert.deepEqual(mergeProgress(old, fresh).streak, { current: 1, best: 12, lastDay: '2026-11-20', freezes: 0 });
  assert.deepEqual(mergeProgress(fresh, old).streak, { current: 1, best: 12, lastDay: '2026-11-20', freezes: 0 });
});

test('daily stats take the larger value per day, so re-merging never double counts', () => {
  const a = base({ daily: { '2026-11-20': { minutes: 10, tasks: 2, xp: 50 } } });
  const b = base({ daily: { '2026-11-20': { minutes: 4, tasks: 3, xp: 40 }, '2026-11-21': { minutes: 1, tasks: 1, xp: 5 } } });
  const m = mergeProgress(a, b);
  assert.deepEqual(m.daily['2026-11-20'], { minutes: 10, tasks: 3, xp: 50 });
  assert.equal(stableKey(mergeProgress(m, b)), stableKey(m), 'merging again changes nothing');
});

test('reminder settings follow the account', () => {
  const local = base({ notifPrefs: { ...DEFAULT_PREFS, reminderMinute: 7 * 60 } });
  const remote = base({ notifPrefs: { ...DEFAULT_PREFS, reminderMinute: 18 * 60 } });
  assert.equal(mergeProgress(local, remote).notifPrefs.reminderMinute, 18 * 60);
});

test('an active track that no longer exists falls back to one that does', () => {
  const local = base({ activeRoadmapId: 'gone' });
  const remote = base({ enrollments: { py: enr('py', []) } });
  assert.equal(mergeProgress(local, remote).activeRoadmapId, 'py');
});

test('merge is commutative for everything except settings and the active track', () => {
  const a = base({ xp: 5, enrollments: { py: enr('py', ['b', 'a']) }, ownedAchievements: ['z', 'y'] });
  const b = base({ xp: 9, enrollments: { py: enr('py', ['c']) }, ownedAchievements: ['x'] });
  const ab = mergeProgress(a, b), ba = mergeProgress(b, a);
  assert.equal(stableKey({ ...ab, activeRoadmapId: null }), stableKey({ ...ba, activeRoadmapId: null }));
});

test('stableKey ignores key order and undefined fields', () => {
  assert.equal(stableKey({ a: 1, b: { y: 2, x: undefined, z: 3 } }), stableKey({ b: { z: 3, y: 2 }, a: 1 }));
});

test('isEmptyProgress spots an untouched starting state', () => {
  assert.equal(isEmptyProgress(base()), true);
  assert.equal(isEmptyProgress(base({ xp: 1 })), false);
});

test('shop: purchases from two devices both survive, and coins are worked out from them', async () => {
  const { coinBalance } = await import('../shop.ts');
  const phone = base({ gold: 200, shop: ['hat-straw'] });
  const laptop = base({ gold: 200, shop: ['sail-red'] });
  const m = mergeProgress(phone, laptop);
  assert.deepEqual(m.shop, ['hat-straw', 'sail-red']);
  assert.equal(coinBalance(m.gold, m.shop ?? []), 200 - 40 - 50);
  assert.ok(!('wearing' in m), 'no undefined fields (Firestore rejects them)');
});

test('shop: what you wear falls back to the free item when you do not own it', async () => {
  const { resolveWearing } = await import('../shop.ts');
  assert.deepEqual(resolveWearing({ hat: 'hat-crown', sail: 'sail-red', pet: 'nope' }, ['sail-red']), { character: 'char-explorer', hat: 'hat-explorer', sail: 'sail-red', pet: 'pet-none' });
});

test('heroes: rewards are earned by bosses and finished tracks, and can never be bought', async () => {
  const { earnedRewards, ownsItem, coinBalance } = await import('../shop.ts');
  assert.deepEqual(earnedRewards({ bossesDefeated: 0, finishedLevels: [] }), []);
  assert.deepEqual(earnedRewards({ bossesDefeated: 1, finishedLevels: [] }), ['char-beast']);
  assert.deepEqual(earnedRewards({ bossesDefeated: 2, finishedLevels: ['beginner'] }), ['char-beast', 'char-knight']);
  assert.deepEqual(earnedRewards({ bossesDefeated: 3, finishedLevels: ['beginner', 'intermediate', 'master'] }).sort(), ['char-beast', 'char-dragon', 'char-knight', 'char-wizard']);
  assert.equal(ownsItem([], 'char-beast'), false, 'a reward is locked until earned');
  assert.equal(ownsItem(['char-beast'], 'char-beast'), true);
  assert.equal(ownsItem([], 'char-explorer'), true, 'the explorer is free');
  assert.equal(coinBalance(100, ['char-beast', 'char-knight']), 100, 'rewards cost nothing');
});
