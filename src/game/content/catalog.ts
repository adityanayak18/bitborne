/**
 * The course catalog, light edition: every roadmap with its days and task names, but no lesson
 * bodies (those are megabytes, in lessons.ts, loaded only where a lesson is shown: see useLessons).
 * Later this comes from the `roadmaps` / `tasks` tables; the shapes are the same.
 */
import type { Language, TrackLevel } from '../engine';
import { PACKED } from './index.gen.ts';
import { unpackIndex, type RoadmapInfo } from './pack.ts';

export type { RoadmapInfo };

/** Every language has all four levels. */
export const ROADMAPS: RoadmapInfo[] = unpackIndex(PACKED);

const BY_ID = new Map(ROADMAPS.map(r => [r.id, r]));

export const getRoadmap = (id: string | null | undefined): RoadmapInfo | null => (id && BY_ID.get(id)) || null;
export const findRoadmap = (language: Language, level: TrackLevel) => getRoadmap(`${language}-${level}`);

/** Where a task sits: its roadmap and day. */
export function findTask(taskId: string) {
  const roadmap = getRoadmap(taskId.split(':')[0]);
  if (!roadmap) return null;
  for (const day of roadmap.days) {
    const task = day.tasks.find(t => t.id === taskId);
    if (task) return { roadmap, day, task };
  }
  return null;
}

export const LANGUAGES: { id: Language; name: string; glyph: string; color: string; blurb: string }[] = [
  { id: 'python', name: 'Python', glyph: 'Py', color: '#ffd23f', blurb: 'Friendly and powerful. The best first language.' },
  { id: 'js', name: 'JavaScript', glyph: 'JS', color: '#ff7a1a', blurb: 'Makes web pages come alive.' },
  { id: 'html', name: 'HTML', glyph: '<>', color: '#ff4d2e', blurb: 'The structure of every web page.' },
  { id: 'css', name: 'CSS', glyph: '{}', color: '#2ee6a6', blurb: 'Colour, layout and style for the web.' },
  { id: 'java', name: 'Java', glyph: 'Jv', color: '#ff4fa3', blurb: 'Android apps and big systems.' },
  { id: 'c', name: 'C', glyph: 'C', color: '#c8ff2e', blurb: 'Close to the machine. Fast and precise.' },
  { id: 'cpp', name: 'C++', glyph: 'C+', color: '#fff3dc', blurb: 'Games, engines and high performance.' },
];

export const LEVELS: { id: TrackLevel; name: string; blurb: string }[] = [
  { id: 'beginner', name: 'Beginner', blurb: 'Start with code blocks and grow into real syntax.' },
  { id: 'intermediate', name: 'Intermediate', blurb: 'Algorithms and syntax challenges.' },
  { id: 'advanced', name: 'Advanced', blurb: 'Data structures and object-oriented design.' },
  { id: 'master', name: 'Master', blurb: 'Optimisation and competitive programming.' },
];

export const languageInfo = (id: Language) => LANGUAGES.find(l => l.id === id)!;
export const totalTasks = (r: { days: { tasks: unknown[] }[] }) => r.days.reduce((n, d) => n + d.tasks.length, 0);
