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

// ─────────────────────── Lessons: read it, hear it, see it ───────────────────────

/** One moment of a code trace: which line runs, what the variables hold, what has been printed. */
export interface TraceStep { line: number; vars?: [name: string, value: string][]; out?: string; note?: string }

/** A picture that explains the idea. Each kind is drawn and animated by LessonSlides. */
export type Visual =
  /** Variables as labelled boxes holding values. */
  | { kind: 'boxes'; boxes: [label: string, value: string][] }
  /** Step through code: the running line lights up, variables and output change as it goes. */
  | { kind: 'trace'; code: string; steps: TraceStep[] }
  /** A list (array) with its positions numbered from 0. */
  | { kind: 'list'; name: string; items: string[]; highlight?: number }
  /** An if/else fork: the test, and which way it goes. */
  | { kind: 'branch'; test: string; yes: string; no: string; result: boolean }
  /** A loop going round: the counter ticks and the body runs each time. */
  | { kind: 'loop'; counter: string; values: string[]; body: string }
  /** A live mini web page (HTML and CSS lessons). */
  | { kind: 'page'; html: string; css?: string };

/** One slide of a lesson: `say` is shown and can be read aloud. */
export interface Slide { say: string; code?: string; visual?: Visual }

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
export interface LessonDay extends RoadmapDay { tasks: LessonTask[]; lesson?: Slide[] }
export interface LessonRoadmap extends Roadmap { summary: string; days: LessonDay[] }

// ─────────────────────── Authoring helpers ───────────────────────

export interface TaskDef { title: string; kind?: TaskKind; teach?: Teach; content: Content }
/**
 * key: the number in the day's id (d01, d02...). Defaults to the day's position. Give it when days
 * are inserted into an existing track, so days players already finished keep their ids.
 */
export interface DayDef { title: string; key?: number; lesson?: Slide[]; tasks: TaskDef[] }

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
 * Builds a roadmap from day definitions. The LAST day is the boss day: its last task is the
 * boss fight (kind 'boss', with a ticking clock); any tasks before it are training for it.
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
      const dayId = `${id}:d${String(d.key ?? dayIndex).padStart(2, '0')}`;
      return {
        id: dayId, dayIndex, title: d.title, isBoss, bossSeconds: isBoss ? bossSeconds : undefined, lesson: d.lesson,
        tasks: d.tasks.map((t, p) => {
          const kind = isBoss && p === d.tasks.length - 1 ? 'boss' : t.kind ?? inferKind(t.content);
          return {
            id: `${dayId}:t${p + 1}`, kind, title: t.title, xpReward: XP[kind],
            parSeconds: PAR[kind] || undefined, teach: t.teach, content: t.content,
          };
        }),
      };
    }),
  };
}
