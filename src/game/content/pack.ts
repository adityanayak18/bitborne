/**
 * The light course index: roadmaps, days and task names, but no lesson bodies.
 * Packed into arrays for the generated file, unpacked once when the app starts.
 */
import type { Roadmap, TaskKind } from '../engine';

/** A roadmap without its lessons: enough for progress, streaks, maps and menus. */
export interface RoadmapInfo extends Roadmap { summary: string }

type PackedTask = [kind: TaskKind, title: string, xp: number, par: number];
type PackedDay = [key: string, dayIndex: number, title: string, boss: 0 | 1, bossSeconds: number, tasks: PackedTask[]];
export type PackedRoadmap = [id: string, language: Roadmap['language'], level: Roadmap['level'], title: string, summary: string, days: PackedDay[]];

export function packIndex(roadmaps: RoadmapInfo[]): PackedRoadmap[] {
  return roadmaps.map(r => [r.id, r.language, r.level, r.title, r.summary, r.days.map((d): PackedDay => {
    d.tasks.forEach((t, p) => { if (t.id !== `${d.id}:t${p + 1}`) throw new Error(`unexpected task id ${t.id}`); });
    if (!d.id.startsWith(`${r.id}:`)) throw new Error(`unexpected day id ${d.id}`);
    return [d.id.slice(r.id.length + 1), d.dayIndex, d.title, d.isBoss ? 1 : 0, d.bossSeconds ?? 0, d.tasks.map((t): PackedTask => [t.kind, t.title, t.xpReward, t.parSeconds ?? 0])];
  })]);
}

export function unpackIndex(packed: PackedRoadmap[]): RoadmapInfo[] {
  return packed.map(([id, language, level, title, summary, days]) => ({
    id, language, level, title, summary,
    days: days.map(([key, dayIndex, dayTitle, boss, bossSeconds, tasks]) => {
      const dayId = `${id}:${key}`;
      return {
        id: dayId, dayIndex, title: dayTitle, isBoss: boss === 1, ...(bossSeconds ? { bossSeconds } : {}),
        tasks: tasks.map(([kind, taskTitle, xpReward, par], p) => ({ id: `${dayId}:t${p + 1}`, kind, title: taskTitle, xpReward, ...(par ? { parSeconds: par } : {}) })),
      };
    }),
  }));
}
