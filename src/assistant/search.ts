/**
 * Byte's "look it up in the course" skill: a tiny search engine over every lesson slide and
 * teach card in all 28 tracks. It lets free-mode Byte answer coding questions the concept
 * list doesn't cover ("what does append do?", "what is a pointer?"), in the course's own
 * words, and say where the idea is taught.
 *
 * Scoring is plain TF-IDF: rare words that match count for more than common ones, matches
 * in the player's own language get a boost, and a hit needs enough of the question covered.
 */
import { languageInfo } from '@/game/content/catalog';
import { lessonsNow } from '@/game/content/load';
import type { Language, TrackLevel } from '@/game/engine';
import { useProgress } from '@/game/progressStore';

export interface Hit { text: string; code?: string; where: string; language: Language; score: number }

interface Doc { text: string; code?: string; where: string; language: Language; roadmapId: string; level: number; terms: Map<string, number>; said: Set<string> }

const LEVEL_ORDER: TrackLevel[] = ['beginner', 'intermediate', 'advanced', 'master'];

const STOP = new Set(('a an and are as at be but by can do does did for from has have how i if in into is it its me my of on or so that the then there these this to was we what when where which who why will with you your use used using about explain tell mean means meaning work works working please pls plz byte want know understand get got make like just also only need some any thing things way another example examples more again simply simple show code program one').split(' '));

/** Lower-case words, with simple endings removed so "loops", "looping" and "loop" meet. */
export function terms(text: string): string[] {
  return (text.toLowerCase().match(/[a-z_][a-z0-9_+#]*/g) ?? [])
    .filter(w => w.length > 1 && !STOP.has(w))
    .map(w => w.length > 4 ? w.replace(/(ing|ies|es|ed|s)$/, m => (m === 'ies' ? 'y' : '')) : w);
}

let docs: Doc[] | null = null;
let idf: Map<string, number> = new Map();

/** False while the lessons are still loading (then there is nothing to search yet). */
function build(): boolean {
  const lessons = lessonsNow();
  if (!lessons) return false;
  docs = [];
  for (const r of lessons.ROADMAPS) {
    for (const d of r.days) {
      const where = `${r.title}, day ${d.dayIndex}: “${d.title}”`;
      const add = (text: string, code?: string) => {
        const tf = new Map<string, number>();
        for (const t of terms(`${text} ${code ?? ''}`)) tf.set(t, (tf.get(t) ?? 0) + 1);
        if (tf.size >= 3) docs!.push({ text, code, where, language: r.language, roadmapId: r.id, level: LEVEL_ORDER.indexOf(r.level), terms: tf, said: new Set(terms(text)) });
      };
      for (const s of d.lesson ?? []) if (s.say.length > 30) add(s.say, s.code);
      for (const t of d.tasks) if (t.teach?.text) add(t.teach.text, t.teach.code);
    }
  }
  const df = new Map<string, number>();
  for (const doc of docs) for (const t of doc.terms.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + docs!.length / n)]));
  return true;
}

/**
 * The best lesson passages for a question, best first. Empty when nothing fits well enough.
 * With a preferred language, only that language's lessons are used if any of them fit:
 * a Python learner asking about variables should never get the C++ answer.
 */
export function searchCourse(question: string, prefer: Language | null, limit = 2, wide = false): Hit[] {
  if (prefer) {
    const own = rank(question, prefer, limit, wide);
    if (own.length >= limit || (own.length && !wide)) return own;
  }
  return rank(question, null, limit, wide);
}

/** `wide` keeps weaker matches too: used for "another example", where any related passage helps. */
function rank(question: string, only: Language | null, limit: number, wide: boolean): Hit[] {
  if (!docs && !build()) return [];
  const q = [...new Set(terms(question))];
  if (!q.length) return [];
  // Words the course never uses ("dinosaur") still count as part of the question, at the
  // highest weight, so a question that is mostly about something else doesn't match.
  const unseen = Math.log(1 + docs!.length);
  const qWeight = q.reduce((n, t) => n + (idf.get(t) ?? unseen), 0);
  if (!qWeight) return [];
  // Lessons from the player's own track, and from levels they have reached, explain things
  // at the right difficulty: a beginner asking about len() wants day 3, not the master track.
  const homeId = useProgress.getState().activeRoadmapId;
  const homeLevel = docs!.find(d => d.roadmapId === homeId)?.level ?? 0;
  const scored: Hit[] = [];
  for (const d of docs!) {
    if (only && d.language !== only) continue;
    let s = 0, matched = 0, inWords = 0;
    for (const t of q) {
      const tf = d.terms.get(t);
      if (!tf) continue;
      const w = idf.get(t) ?? 0;
      // A word in the explanation counts fully; one that only appears inside the code counts less.
      const said = d.said.has(t);
      s += w * (1 + Math.log(tf)) * (said ? 1 : 0.4);
      matched += w;
      if (said) inWords += w;
    }
    if (!s || matched / qWeight < 0.5 || inWords / qWeight < 0.3) continue;
    if (d.roadmapId === homeId) s *= 1.8;
    s *= d.level <= homeLevel ? 1.2 : 1 / (1 + 0.5 * (d.level - homeLevel));
    scored.push({ text: d.text, code: d.code, where: d.where, language: d.language, score: s });
  }
  scored.sort((a, b) => b.score - a.score);
  const out: Hit[] = [];
  for (const h of scored) {
    if (out.some(o => o.text === h.text)) continue;
    if (!wide && out.length && h.score < out[0].score * 0.7) break;
    out.push(h);
    if (out.length === limit) break;
  }
  return out;
}

export const languageName = (l: Language) => languageInfo(l).name;
