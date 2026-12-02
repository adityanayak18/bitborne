/**
 * What Byte remembers about the player, on this device only.
 *
 * Long-term (saved in localStorage): the name they asked to be called, a learning goal,
 * the topics they asked about and the last time they chatted. Nothing here is secret, and
 * the app works the same if storage is blocked (private windows, cleared data).
 *
 * Short-term (this chat only): what Byte is waiting for next ("ask your doubt", "yes to
 * opening the lesson", an answer to a review question) and the last thing it explained,
 * so follow-ups like "yes", "another example" or "simpler please" make sense.
 */

export interface Goal { roadmapId: string; byDay: string }
export interface Saved {
  name?: string;
  goal?: Goal;
  topics: string[];
  lastChat?: number;
  quizRight: number;
  quizAsked: number;
}

const KEY = 'bitborne.byte.memory';
let saved: Saved | null = null;

export function memory(): Saved {
  if (saved) return saved;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    saved = raw ? { topics: [], quizRight: 0, quizAsked: 0, ...JSON.parse(raw) } : null;
  } catch { saved = null; }
  return (saved ??= { topics: [], quizRight: 0, quizAsked: 0 });
}

export function remember(patch: Partial<Saved>) {
  saved = { ...memory(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage blocked: keep it for this visit */ }
}

export function noteTopic(topic: string) {
  const topics = [topic, ...memory().topics.filter(t => t !== topic)].slice(0, 12);
  remember({ topics });
}

// ─────────────────────── This chat only ───────────────────────

export interface ReviewQuestion { prompt: string; code?: string; options: string[]; answer: number; explain: string; from: string }

export type Pending =
  | { kind: 'doubt' }
  | { kind: 'feeling' }
  | { kind: 'offer'; action: 'open-lesson' | 'open-tracks' | 'quiz' | 'plan' }
  | { kind: 'switch'; language: string; level: string }
  | { kind: 'quiz'; q: ReviewQuestion }
  | { kind: 'goal-days' }
  | { kind: 'name' };

export interface Session {
  pending: Pending | null;
  /** The last coding idea Byte explained: a concept name or a course-search hit. */
  lastTopic: string | null;
  /** Words from the last question, for "another example" / "simpler". */
  lastQuery: string | null;
  /** How many course passages for lastQuery have been shown, so "another example" moves on. */
  shown: number;
  /** How many replies in a row Byte didn't understand, to change tack instead of repeating. */
  misses: number;
}

export const session: Session = { pending: null, lastTopic: null, lastQuery: null, shown: 0, misses: 0 };
export function resetSession() { Object.assign(session, { pending: null, lastTopic: null, lastQuery: null, shown: 0, misses: 0 }); }
