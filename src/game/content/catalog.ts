/**
 * The curriculum catalog: every roadmap the app ships with.
 * Later this comes from the `roadmaps` / `tasks` tables; the shapes are the same.
 */
import type { Language, TrackLevel } from '../engine';
import type { LessonRoadmap, LessonTask, LessonDay } from './types.ts';
import { pythonBeginner } from './pythonBeginner.ts';
import { pythonIntermediate, pythonAdvanced, pythonMaster } from './pythonTracks.ts';
import { deepen, grow } from './kit.ts';
import { pyIntermediateDeep } from './deep/pythonIntermediate.ts';
import { pyAdvancedDeep } from './deep/pythonAdvanced.ts';
import { pyMasterDeep } from './deep/pythonMaster.ts';
import { pyIntermediate } from './grow/pythonIntermediate.ts';
import { pyAdvanced } from './grow/pythonAdvanced.ts';
import { pyMaster } from './grow/pythonMaster.ts';
import { jsIntermediateGrowth } from './grow/jsIntermediate.ts';
import { jsAdvancedGrowth } from './grow/jsAdvanced.ts';
import { jsMasterGrowth } from './grow/jsMaster.ts';
import { htmlAdvancedGrowth, htmlIntermediateGrowth, htmlMasterGrowth } from './grow/htmlTracks.ts';
import { cssAdvancedGrowth, cssIntermediateGrowth, cssMasterGrowth } from './grow/cssTracks.ts';
import { cAdvancedGrowth, cIntermediateGrowth, cMasterGrowth } from './grow/cTracks.ts';
import { cppAdvancedGrowth, cppIntermediateGrowth, cppMasterGrowth } from './grow/cppTracks.ts';
import { javaAdvancedGrowth, javaIntermediateGrowth, javaMasterGrowth } from './grow/javaTracks.ts';
import { jsBeginner } from './jsBeginner.ts';
import { jsBeginnerDeep } from './deep/jsBeginner.ts';
import { jsIntermediateDeep } from './deep/jsIntermediate.ts';
import { jsAdvancedDeep } from './deep/jsAdvanced.ts';
import { jsMasterDeep } from './deep/jsMaster.ts';
import { htmlBeginnerDeep } from './deep/htmlBeginner.ts';
import { htmlIntermediateDeep } from './deep/htmlIntermediate.ts';
import { htmlAdvancedDeep } from './deep/htmlAdvanced.ts';
import { htmlMasterDeep } from './deep/htmlMaster.ts';
import { cssBeginnerDeep } from './deep/cssBeginner.ts';
import { cssIntermediateDeep } from './deep/cssIntermediate.ts';
import { cssAdvancedDeep } from './deep/cssAdvanced.ts';
import { cssMasterDeep } from './deep/cssMaster.ts';
import { cBeginnerDeep } from './deep/cBeginner.ts';
import { cIntermediateDeep } from './deep/cIntermediate.ts';
import { cAdvancedDeep } from './deep/cAdvanced.ts';
import { cMasterDeep } from './deep/cMaster.ts';
import { cppBeginnerDeep } from './deep/cppBeginner.ts';
import { cppIntermediateDeep } from './deep/cppIntermediate.ts';
import { cppAdvancedDeep } from './deep/cppAdvanced.ts';
import { cppMasterDeep } from './deep/cppMaster.ts';
import { javaBeginnerDeep } from './deep/javaBeginner.ts';
import { javaIntermediateDeep } from './deep/javaIntermediate.ts';
import { javaAdvancedDeep } from './deep/javaAdvanced.ts';
import { javaMasterDeep } from './deep/javaMaster.ts';
import { htmlBeginner, cssBeginner } from './web.ts';
import { cBeginner, cppBeginner, javaBeginner } from './compiled.ts';
import { jsIntermediate, jsAdvanced, jsMaster } from './jsTracks.ts';
import { htmlIntermediate, htmlAdvanced, htmlMaster, cssIntermediate, cssAdvanced, cssMaster } from './webTracks.ts';
import {
  cIntermediate, cAdvanced, cMaster, cppIntermediate, cppAdvanced, cppMaster, javaIntermediate, javaAdvanced, javaMaster,
} from './compiledTracks.ts';

/** Every language has all four levels. */
export const ROADMAPS: LessonRoadmap[] = [
  pythonBeginner, deepen(grow(pythonIntermediate, pyIntermediate), pyIntermediateDeep), deepen(grow(pythonAdvanced, pyAdvanced), pyAdvancedDeep), deepen(grow(pythonMaster, pyMaster), pyMasterDeep),
  deepen(jsBeginner, jsBeginnerDeep), deepen(grow(jsIntermediate, jsIntermediateGrowth), jsIntermediateDeep), deepen(grow(jsAdvanced, jsAdvancedGrowth), jsAdvancedDeep), deepen(grow(jsMaster, jsMasterGrowth), jsMasterDeep),
  deepen(htmlBeginner, htmlBeginnerDeep), deepen(grow(htmlIntermediate, htmlIntermediateGrowth), htmlIntermediateDeep), deepen(grow(htmlAdvanced, htmlAdvancedGrowth), htmlAdvancedDeep), deepen(grow(htmlMaster, htmlMasterGrowth), htmlMasterDeep),
  deepen(cssBeginner, cssBeginnerDeep), deepen(grow(cssIntermediate, cssIntermediateGrowth), cssIntermediateDeep), deepen(grow(cssAdvanced, cssAdvancedGrowth), cssAdvancedDeep), deepen(grow(cssMaster, cssMasterGrowth), cssMasterDeep),
  deepen(cBeginner, cBeginnerDeep), deepen(grow(cIntermediate, cIntermediateGrowth), cIntermediateDeep), deepen(grow(cAdvanced, cAdvancedGrowth), cAdvancedDeep), deepen(grow(cMaster, cMasterGrowth), cMasterDeep),
  deepen(cppBeginner, cppBeginnerDeep), deepen(grow(cppIntermediate, cppIntermediateGrowth), cppIntermediateDeep), deepen(grow(cppAdvanced, cppAdvancedGrowth), cppAdvancedDeep), deepen(grow(cppMaster, cppMasterGrowth), cppMasterDeep),
  deepen(javaBeginner, javaBeginnerDeep), deepen(grow(javaIntermediate, javaIntermediateGrowth), javaIntermediateDeep), deepen(grow(javaAdvanced, javaAdvancedGrowth), javaAdvancedDeep), deepen(grow(javaMaster, javaMasterGrowth), javaMasterDeep),
];

const BY_ID = new Map(ROADMAPS.map(r => [r.id, r]));

export const getRoadmap = (id: string | null | undefined): LessonRoadmap | null => (id && BY_ID.get(id)) || null;
export const findRoadmap = (language: Language, level: TrackLevel) => getRoadmap(`${language}-${level}`);

export function findLessonTask(taskId: string): { roadmap: LessonRoadmap; day: LessonDay; task: LessonTask } | null {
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
export const totalTasks = (r: LessonRoadmap) => r.days.reduce((n, d) => n + d.tasks.length, 0);
