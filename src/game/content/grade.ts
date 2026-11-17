/** Pure grading rules, shared by the app, the content tests and (later) the API. */
import type { BlocksStep, QuizStep, SpotStep, StdoutTest } from './types';

/** Trailing spaces on each line and trailing blank lines don't matter. */
export function normalizeOutput(s: string): string {
  return s.replace(/\r\n/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '');
}

export function gradeStdout(test: StdoutTest, stdout: string): boolean {
  return normalizeOutput(stdout) === normalizeOutput(test.expect);
}

export const gradeQuiz = (q: QuizStep, choice: number) => choice === q.answer;
export const gradeSpot = (s: SpotStep, line: number) => line === s.bugLine;

const squash = (parts: string[]) => parts.join('').replace(/\s+/g, '');
const sameLines = (a: string[], b: string[]) => a.length === b.length && a.every((l, i) => l.trimEnd() === b[i].trimEnd());

export function gradeBlocks(b: BlocksStep, answer: string[]): boolean {
  const accepted = [b.solution, ...(b.alt ?? [])];
  return b.mode === 'token'
    ? accepted.some(s => squash(s) === squash(answer))
    : accepted.some(s => sameLines(s, answer));
}

/** The program a blocks answer represents, for display. */
export function blocksToCode(b: BlocksStep, answer: string[]): string {
  if (b.mode === 'line') return answer.join('\n');
  // Token tiles are joined with spaces, then tidied so the result reads like real code:
  // print("Hi") rather than print ( "Hi" ).
  return answer.join(' ')
    .replace(/\s+([),;])/g, '$1')        // no space before ) , ;
    .replace(/\(\s+/g, '(')             // none after (
    .replace(/([\w\]])\s+\(/g, '$1(')   // none between a name and its (
    .replace(/\s+\./g, '.');            // none before .method
}

/** Deterministic shuffle (seeded by the task id) so a tile bank looks the same on every visit. */
export function shuffled<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rand = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  // Never hand the learner the answer already in order.
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}
