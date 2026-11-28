/**
 * Shorthand for writing lessons: one call per task, so a day of ten tasks stays readable.
 * Everything here builds the same TaskDef objects as writing them out by hand.
 */
import type { TaskKind } from '../engine';
import type { DayDef, DomTest, LessonRoadmap, Slide, StdoutTest, Step, TaskDef, Teach, Visual } from './types.ts';
import { defineRoadmap } from './types.ts';

type Extra = { teach?: Teach | string; kind?: TaskKind };
const teachOf = (t?: Teach | string): Teach | undefined => (typeof t === 'string' ? { text: t } : t);
const extra = (e?: Extra) => ({ teach: teachOf(e?.teach), kind: e?.kind });

/** Multiple choice. `answer` is the index of the right option. */
export const quiz = (title: string, prompt: string, code: string | undefined, options: string[], answer: number, explain: string, e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'quiz', prompt, code, options, answer, explain } });

/** Arrange lines of code. `solution` in order; `wrong` are distractor lines. */
export const lines = (title: string, prompt: string, solution: string[], wrong: string[], explain: string, e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'blocks', mode: 'line', prompt, tiles: [...solution, ...wrong], solution, explain } });

/** Arrange pieces of one line. */
export const tokens = (title: string, prompt: string, solution: string[], wrong: string[], explain: string, e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'blocks', mode: 'token', prompt, tiles: [...solution, ...wrong], solution, explain } });

/** Tap the broken line (1-based). */
export const spot = (title: string, prompt: string, code: string, bugLine: number, explain: string, e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'spot', prompt, code, bugLine, explain } });

/** Write real code (Python or JavaScript); the solution is run against the tests by `npm test`. */
export const write = (title: string, prompt: string, starter: string, solution: string, tests: StdoutTest[], hints: string[], e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'code', prompt, starter, solution, tests, hints } });

/** One stdout test. */
export const out = (label: string, expect: string, stdin?: string, append?: string): StdoutTest => ({ label, expect, stdin, append });

/** HTML or CSS with a live preview. */
export const web = (title: string, prompt: string, edit: 'html' | 'css', html: string, css: string, solution: string, tests: DomTest[], hints: string[], e?: Extra): TaskDef =>
  ({ title, ...extra(e), content: { type: 'web', prompt, edit, html, css, solution, tests, hints } });

/** A boss for tracks without a code runner: a run of quick steps. */
export const gauntlet = (title: string, prompt: string, steps: Step[]): TaskDef => ({ title, content: { type: 'gauntlet', prompt, steps } });

/** Steps for a gauntlet (same shapes as the tasks above, without titles). */
export const q = (prompt: string, code: string | undefined, options: string[], answer: number, explain: string): Step => ({ type: 'quiz', prompt, code, options, answer, explain });
export const s = (prompt: string, code: string, bugLine: number, explain: string): Step => ({ type: 'spot', prompt, code, bugLine, explain });
export const l = (prompt: string, solution: string[], wrong: string[], explain: string): Step => ({ type: 'blocks', mode: 'line', prompt, tiles: [...solution, ...wrong], solution, explain });

/** A lesson slide. */
export const slide = (say: string, visual?: Visual, code?: string): Slide => ({ say, visual, code });

// ─────────────────────── Growing a short track into a full week ───────────────────────


/** What a 4-day track (3 days + boss) needs to become 7 days of 10 tasks, each with a lesson. */
export interface Growth {
  /** For the three existing days: their lesson and the tasks added after the original three. */
  days: [{ lesson: Slide[]; more: TaskDef[] }, { lesson: Slide[]; more: TaskDef[] }, { lesson: Slide[]; more: TaskDef[] }];
  /** Three new days, inserted before the boss. */
  added: [DayDef, DayDef, DayDef];
  /** The boss day: its lesson, and the warm-ups that come before the fight. */
  boss: { lesson: Slide[]; warmups: TaskDef[] };
}

/**
 * Rebuilds a track with its original tasks kept exactly as they were (same ids for the first
 * three days), plus the growth. The boss fight stays the last task of the last day.
 */
export function grow(r: LessonRoadmap, g: Growth): LessonRoadmap {
  const asDef = (d: LessonRoadmap['days'][number]): DayDef => ({
    title: d.title,
    tasks: d.tasks.map(t => ({ title: t.title, kind: t.kind === 'boss' ? undefined : t.kind, teach: t.teach, content: t.content })),
  });
  const [d1, d2, d3, boss] = r.days.map(asDef);
  const days: DayDef[] = [
    { ...d1, lesson: g.days[0].lesson, tasks: [...d1.tasks, ...g.days[0].more] },
    { ...d2, lesson: g.days[1].lesson, tasks: [...d2.tasks, ...g.days[1].more] },
    { ...d3, lesson: g.days[2].lesson, tasks: [...d3.tasks, ...g.days[2].more] },
    ...g.added,
    { ...boss, lesson: g.boss.lesson, tasks: [...g.boss.warmups, ...boss.tasks] },
  ];
  return defineRoadmap(r.language, r.level, r.title, r.summary, days, r.days.at(-1)!.bossSeconds);
}

// ─────────────────────── Deepening a 7-day track to 14 days ───────────────────────

/** More for one existing day: extra lesson slides (after its own) and extra tasks (after its own). */
export interface DayExtra { slides?: Slide[]; tasks: TaskDef[] }
export interface Deepening {
  title?: string; summary?: string;
  /** Extras for the existing days, by their key (1–7; 7 is the boss day, whose extras go before the fight). */
  extra: Partial<Record<number, DayExtra>>;
  /** New days, each with a key from 8 up. */
  days: DayDef[];
  /** Every day key in teaching order. The boss day (7) must be last. */
  order: number[];
}

/**
 * Turns a 7-day track into a longer one. The existing days keep their ids (d01–d07) and their
 * tasks keep theirs (new tasks are added after them), so finished progress is never lost.
 */
export function deepen(r: LessonRoadmap, p: Deepening): LessonRoadmap {
  const byKey = new Map<number, DayDef>();
  r.days.forEach((d, i) => {
    const key = Number(d.id.slice(-2)) || i + 1;
    const x = p.extra[key];
    const own = d.tasks.map(t => ({ title: t.title, kind: t.kind === 'boss' ? undefined : t.kind, teach: t.teach, content: t.content }));
    const isBoss = i === r.days.length - 1;
    byKey.set(key, {
      title: d.title, key, lesson: [...(d.lesson ?? []), ...(x?.slides ?? [])],
      // On the boss day the extra warm-ups go before the fight, which must stay last.
      tasks: isBoss ? [...own.slice(0, -1), ...(x?.tasks ?? []), own.at(-1)!] : [...own, ...(x?.tasks ?? [])],
    });
  });
  for (const d of p.days) byKey.set(d.key!, d);
  const days = p.order.map(k => { const d = byKey.get(k); if (!d) throw new Error(`${r.id}: no day ${k}`); return d; });
  if (days.length !== byKey.size) throw new Error(`${r.id}: order lists ${days.length} of ${byKey.size} days`);
  return defineRoadmap(r.language, r.level, p.title ?? r.title, p.summary ?? r.summary, days, r.days.at(-1)!.bossSeconds);
}
