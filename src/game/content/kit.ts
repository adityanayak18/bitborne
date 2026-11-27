/**
 * Shorthand for writing lessons: one call per task, so a day of ten tasks stays readable.
 * Everything here builds the same TaskDef objects as writing them out by hand.
 */
import type { TaskKind } from '../engine';
import type { DomTest, Slide, StdoutTest, Step, TaskDef, Teach, Visual } from './types.ts';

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
