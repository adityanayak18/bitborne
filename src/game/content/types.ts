/**
 * Lesson content model. Pure data: no React, no I/O.
 *
 * Every task carries one `Content`. Four of the types are graded entirely on the device
 * with no code execution (quiz, blocks, spot, gauntlet), which is what lets the C, C++ and
 * Java tracks work offline without a compiler. `code` and `web` run the learner's code in a
 * sandbox (see src/game/run).
 */
import type { Language, Roadmap, RoadmapDay, Task, TaskKind, TrackLevel } from '../engine';

/** A short teaching card shown before the task. */
export interface Teach { text: string; code?: string }

/** Multiple choice. */
export interface QuizStep { type: 'quiz'; prompt: string; code?: string; options: string[]; answer: number; explain: string }

/**
 * Block coding: arrange tiles into a program. `tiles` is the bank (solution tiles plus any
 * distractors, shown shuffled). In 'line' mode each tile is a line of code; in 'token' mode
 * tiles are pieces of one line and whitespace is ignored when grading.
 */
export interface BlocksStep {
  type: 'blocks'; prompt: string; mode: 'line' | 'token';
  tiles: string[]; solution: string[]; alt?: string[][]; explain?: string;
}

/** Spot the bug: tap the line that is wrong. `bugLine` is 1-based. */
export interface SpotStep { type: 'spot'; prompt: string; code: string; bugLine: number; explain: string }

export type Step = QuizStep | BlocksStep | SpotStep;

/**
 * One stdout test: run `code + append` with `stdin`, compare what it prints to `expect`.
 * Trailing spaces and trailing blank lines are ignored.
 */
export interface StdoutTest {
  label: string; stdin?: string; append?: string; expect: string;
  /** A big-input test that slow (brute-force) code is meant to time out on. */
  heavy?: boolean;
}

/** Write (or fix) real code. `solution` must pass every test — checked by `npm test`. */
export interface CodeContent {
  type: 'code'; prompt: string; starter: string; solution: string; tests: StdoutTest[]; hints: string[];
}

/** One DOM check, run inside the sandboxed preview frame. */
export interface DomTest {
  label: string; selector: string;
  /** Exact number of matches; default is "at least one". */
  count?: number;
  /** Some match contains this text (case-insensitive). */
  text?: string;
  /** Computed style of the first match, e.g. ['display', 'flex']. */
  style?: [prop: string, value: string];
  /** Attribute of the first match; '*' means "present and not empty". */
  attr?: [name: string, value: string];
}

/** HTML / CSS task with a live preview. The learner edits one of the two panes. */
export interface WebContent {
  type: 'web'; prompt: string; edit: 'html' | 'css'; html: string; css: string;
  solution: string; tests: DomTest[]; hints: string[];
}

/** Boss fight for tracks without a runner: a run of quick steps, one hit per step. */
export interface GauntletContent { type: 'gauntlet'; prompt: string; steps: Step[] }

export type Content = Step | CodeContent | WebContent | GauntletContent;

export interface LessonTask extends Task { teach?: Teach; content: Content }
export interface LessonDay extends RoadmapDay { tasks: LessonTask[] }
export interface LessonRoadmap extends Roadmap { summary: string; days: LessonDay[] }

// ─────────────────────── Authoring helpers ───────────────────────

export interface TaskDef { title: string; kind?: TaskKind; teach?: Teach; content: Content }
export interface DayDef { title: string; tasks: TaskDef[] }

const XP: Record<TaskKind, number> = { quiz: 15, blocks: 20, debug: 25, syntax: 25, challenge: 35, boss: 120 };
const PAR: Record<TaskKind, number> = { quiz: 45, blocks: 90, debug: 75, syntax: 240, challenge: 420, boss: 0 };

function inferKind(c: Content): TaskKind {
  if (c.type === 'quiz') return 'quiz';
  if (c.type === 'blocks') return 'blocks';
  if (c.type === 'spot') return 'debug';
  if (c.type === 'gauntlet') return 'boss';
  return 'syntax';
}

/**
 * Builds a roadmap from day definitions. The LAST day is always the boss fight
 * (the end-of-week challenge), so its single task gets kind 'boss' and a ticking clock.
 */
export function defineRoadmap(
  language: Language, level: TrackLevel, title: string, summary: string, days: DayDef[], bossSeconds = 600,
): LessonRoadmap {
  const id = `${language}-${level}`;
  return {
    id, language, level, title, summary,
    days: days.map((d, i) => {
      const dayIndex = i + 1;
      const isBoss = dayIndex === days.length;
      const dayId = `${id}:d${String(dayIndex).padStart(2, '0')}`;
      return {
        id: dayId, dayIndex, title: d.title, isBoss, bossSeconds: isBoss ? bossSeconds : undefined,
        tasks: d.tasks.map((t, p) => {
          const kind = isBoss ? 'boss' : t.kind ?? inferKind(t.content);
          return {
            id: `${dayId}:t${p + 1}`, kind, title: t.title, xpReward: XP[kind],
            parSeconds: PAR[kind] || undefined, teach: t.teach, content: t.content,
          };
        }),
      };
    }),
  };
}
