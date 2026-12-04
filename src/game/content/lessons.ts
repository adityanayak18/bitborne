/**
 * Every lesson, in full (megabytes). Import this only where lessons are shown, ideally with
 * `import()`; everything else uses the light index in catalog.ts.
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

export const getLessonRoadmap = (id: string | null | undefined): LessonRoadmap | null => (id && BY_ID.get(id)) || null;
export const findLessonRoadmap = (language: Language, level: TrackLevel) => getLessonRoadmap(`${language}-${level}`);

export function findLessonTask(taskId: string): { roadmap: LessonRoadmap; day: LessonDay; task: LessonTask } | null {
  const roadmap = getLessonRoadmap(taskId.split(':')[0]);
  if (!roadmap) return null;
  for (const day of roadmap.days) {
    const task = day.tasks.find(t => t.id === taskId);
    if (task) return { roadmap, day, task };
  }
  return null;
}
