/**
 * Sailing between islands, in the real 3D map.
 *
 *   idle     the hero walks around their island
 *   toDock   a voyage was asked for: walk the hero to the boat at the dock
 *   unlock   a small, simple coding question unlocks the boat
 *   sailing  free sailing: tap the sea to set a course, or steer by hand
 *   caught   a pirate ship caught you: a real coding question
 *   landing  you reached an island: go ashore or keep sailing
 *
 * Positions change every frame, so they live in plain mutable objects (`live`, `input`) that
 * the 3D scene reads and writes; React only hears about phase changes.
 */
import { create } from 'zustand';
import { LEVELS, ROADMAPS } from './content/catalog';
import { lessonsNow, loadLessons } from './content/load';
import { useProgress } from './progressStore';
import { coinBalance, pirateLoot } from './shop';

export type VoyagePhase = 'idle' | 'toDock' | 'unlock' | 'sailing' | 'caught' | 'landing';
export type QLang = 'python' | 'javascript' | 'web' | 'clike';

export interface CodeQuestion { prompt: string; code?: string; options: string[]; answer: number; explain: string; from?: string }

export const langForIsland = (id: string | null | undefined): QLang =>
  id === 'js' ? 'javascript' : id === 'html' || id === 'css' ? 'web' : id === 'java' || id === 'c' || id === 'cpp' ? 'clike' : 'python';

/** Small questions that unlock the boat: one idea each, for absolute beginners. */
const DOCK: Record<QLang, CodeQuestion[]> = {
  python: [
    { prompt: 'What does this show on the screen?', code: 'print("Ahoy")', options: ['Ahoy', 'print', '"Ahoy" print'], answer: 0, explain: 'print shows whatever is inside the brackets. The quotes just mark where the text starts and ends.' },
    { prompt: 'What does this show?', code: 'x = 3\nprint(x + 2)', options: ['5', '32', 'x + 2'], answer: 0, explain: 'x holds 3, so x + 2 is 5.' },
    { prompt: 'Which line shows Hello?', options: ['print("Hello")', 'say Hello', 'show = Hello'], answer: 0, explain: 'In Python, print(...) puts text on the screen.' },
    { prompt: 'What does # do in Python?', code: '# raise the sails', options: ['Starts a note the computer ignores', 'Makes a number', 'Stops the program'], answer: 0, explain: 'Lines starting with # are comments: notes for humans.' },
  ],
  javascript: [
    { prompt: 'What does this show?', code: 'console.log("Ahoy")', options: ['Ahoy', 'console', 'log'], answer: 0, explain: 'console.log shows what is inside the brackets.' },
    { prompt: 'What does this show?', code: 'let x = 3;\nconsole.log(x + 2);', options: ['5', '32', 'x + 2'], answer: 0, explain: 'x holds 3, so x + 2 is 5.' },
    { prompt: 'Which line makes a variable called gold?', options: ['let gold = 5;', 'gold == 5', 'make gold 5'], answer: 0, explain: 'let creates a variable; = puts a value in it.' },
    { prompt: 'What does // do?', code: '// raise the sails', options: ['Starts a comment', 'Divides by two', 'Ends the program'], answer: 0, explain: 'Text after // is a comment, ignored by the computer.' },
  ],
  web: [
    { prompt: 'Which tag makes the biggest heading?', options: ['<h1>', '<h6>', '<head>'], answer: 0, explain: '<h1> is the top-level, biggest heading.' },
    { prompt: 'What does this CSS change?', code: 'p { color: red; }', options: ['The text colour of paragraphs', 'The page size', 'The font name'], answer: 0, explain: 'color sets the text colour.' },
    { prompt: 'Which tag makes a link?', options: ['<a>', '<link>', '<p>'], answer: 0, explain: '<a href="..."> is an anchor: a clickable link.' },
    { prompt: 'What is <p> for?', options: ['A paragraph of text', 'A picture', 'A page title'], answer: 0, explain: '<p> wraps a paragraph.' },
  ],
  clike: [
    { prompt: 'What is x at the end?', code: 'int x = 3;\nx = x + 2;', options: ['5', '3', '32'], answer: 0, explain: 'x starts at 3 and we add 2.' },
    { prompt: 'What ends most statements in Java, C and C++?', options: [';', '.', ':'], answer: 0, explain: 'A semicolon ends a statement.' },
    { prompt: 'Which type holds whole numbers?', options: ['int', 'text', 'dot'], answer: 0, explain: 'int is short for integer: a whole number.' },
    { prompt: 'What does // do?', code: '// raise the sails', options: ['Starts a comment', 'Divides', 'Prints'], answer: 0, explain: 'Text after // is ignored by the compiler.' },
  ],
};

/** Pirate questions: real code reading, a clear step up from the dock. */
const PIRATE: Record<QLang, CodeQuestion[]> = {
  python: [
    { prompt: 'What does this print?', code: 'for i in range(3):\n    print(i)', options: ['0 1 2', '1 2 3', '0 1 2 3'], answer: 0, explain: 'range(3) counts 0, 1, 2. It stops before 3.' },
    { prompt: 'What does this print?', code: 'loot = [4, 7, 1]\nprint(loot[1])', options: ['7', '4', '1'], answer: 0, explain: 'Lists start counting at 0, so loot[1] is the second item.' },
    { prompt: 'What does this print?', code: 'print(len("parrot"))', options: ['6', '5', 'parrot'], answer: 0, explain: 'len counts the letters: p-a-r-r-o-t.' },
    { prompt: 'What does this print?', code: 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)', options: ['6', '3', '123'], answer: 0, explain: 'The loop adds 1, then 2, then 3.' },
    { prompt: 'What does this print?', code: 'print(7 // 2)', options: ['3', '3.5', '4'], answer: 0, explain: '// divides and drops the remainder.' },
    { prompt: 'What does this print?', code: 'print("ab" * 3)', options: ['ababab', 'ab3', 'error'], answer: 0, explain: 'Multiplying text repeats it.' },
    { prompt: 'What does this print?', code: 'x = 4\nif x > 5:\n    print("big")\nelse:\n    print("small")', options: ['small', 'big', 'nothing'], answer: 0, explain: '4 is not greater than 5, so the else part runs.' },
  ],
  javascript: [
    { prompt: 'What does this print?', code: 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}', options: ['0 1 2', '1 2 3', '0 1 2 3'], answer: 0, explain: 'i starts at 0 and the loop stops when i reaches 3.' },
    { prompt: 'What does this print?', code: 'const loot = [4, 7, 1];\nconsole.log(loot[1]);', options: ['7', '4', '1'], answer: 0, explain: 'Arrays count from 0.' },
    { prompt: 'What does this print?', code: 'console.log("5" + 2);', options: ['52', '7', 'NaN'], answer: 0, explain: 'Adding to a string joins the text.' },
    { prompt: 'What does this print?', code: 'console.log(7 % 3);', options: ['1', '2', '2.33'], answer: 0, explain: '% gives the remainder: 7 = 3 + 3 + 1.' },
    { prompt: 'What does this print?', code: 'const d = [1, 2, 3].map(n => n * 2);\nconsole.log(d);', options: ['[2, 4, 6]', '[1, 2, 3]', '12'], answer: 0, explain: 'map runs the function on every item.' },
    { prompt: 'What does this print?', code: 'console.log("parrot".length);', options: ['6', '5', 'undefined'], answer: 0, explain: 'length counts the characters.' },
    { prompt: 'What does this print?', code: 'let x = 4;\nconsole.log(x > 5 ? "big" : "small");', options: ['small', 'big', 'true'], answer: 0, explain: 'The ? : picks the second value when the test is false.' },
  ],
  web: [
    { prompt: 'Which colour is the paragraph?', code: '<p class="note">Ahoy</p>\n\np { color: purple; }\n.note { color: green; }', options: ['green', 'purple', 'black'], answer: 0, explain: 'A class selector is more specific than a tag selector, so it wins.' },
    { prompt: 'Which list numbers its items 1, 2, 3?', options: ['<ol>', '<ul>', '<li>'], answer: 0, explain: '<ol> is an ordered (numbered) list.' },
    { prompt: 'What does this selector pick?', code: '#map { border: 2px solid; }', options: ['The element with id="map"', 'Every <map> tag', 'Elements with class="map"'], answer: 0, explain: '# selects by id, . selects by class.' },
    { prompt: 'Which space is inside the border?', options: ['padding', 'margin', 'gap'], answer: 0, explain: 'Padding is inside the border, margin is outside.' },
    { prompt: 'Which attribute describes an image for screen readers?', code: '<img src="ship.png" ???="A pirate ship">', options: ['alt', 'title', 'name'], answer: 0, explain: 'alt text is read aloud when the image cannot be seen.' },
    { prompt: 'With display: flex, which way do children line up by default?', options: ['In a row', 'In a column', 'Stacked on top of each other'], answer: 0, explain: 'flex-direction defaults to row.' },
  ],
  clike: [
    { prompt: 'What does this print?', code: 'for (int i = 0; i < 3; i++)\n    print(i);', options: ['0 1 2', '1 2 3', '0 1 2 3'], answer: 0, explain: 'i starts at 0 and the loop stops when i reaches 3.' },
    { prompt: 'What is a?', code: 'int a = 7 / 2;', options: ['3', '3.5', '4'], answer: 0, explain: 'Dividing two ints throws away the remainder.' },
    { prompt: 'What is r?', code: 'int r = 7 % 3;', options: ['1', '2', '0'], answer: 0, explain: '% is the remainder.' },
    { prompt: 'What is x?', code: 'int x = 5;\nx++;', options: ['6', '5', '10'], answer: 0, explain: '++ adds one.' },
    { prompt: 'What is loot[1]?', code: 'int loot[] = {4, 7, 1};', options: ['7', '4', '1'], answer: 0, explain: 'Arrays count from 0.' },
    { prompt: 'What is i at the end?', code: 'int i = 0;\nwhile (i < 5) i += 2;', options: ['6', '5', '4'], answer: 0, explain: 'i goes 0, 2, 4, 6 and stops once it is not below 5.' },
  ],
};

/** Shuffle a question's options so the right answer is not always first. */
function shuffled(q: CodeQuestion): CodeQuestion {
  const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
  return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
}
const pick = (list: CodeQuestion[], not?: CodeQuestion | null) => {
  const pool = list.filter(q => q.prompt + q.code !== (not ? not.prompt + not.code : ''));
  return shuffled(pool[Math.floor(Math.random() * pool.length)]);
};

/**
 * A question from the player's own course, at the HIGHEST level they have reached in the
 * language they are learning now: a master-level player gets master-level questions.
 *   dock    something from the days they have already done (a warm-up),
 *   pirate  something from their most recent days, the hardest they have met so far.
 * Null when that track has no multiple-choice questions yet (the built-in sets are used).
 */
export function courseQuestion(kind: 'dock' | 'pirate', not?: CodeQuestion | null): CodeQuestion | null {
  const s = useProgress.getState();
  const active = ROADMAPS.find(r => r.id === s.activeRoadmapId);
  if (!active) return null;
  const rank = (id: string) => LEVELS.findIndex(l => l.id === id);
  // The highest level started in this language (enrolling means the player reached it).
  const reached = ROADMAPS.filter(r => r.language === active.language && s.enrollments[r.id])
    .sort((a, b) => rank(b.level) - rank(a.level))[0] ?? active;
  const done = new Set(s.enrollments[reached.id]?.completedDayIds ?? []);
  const lastDone = Math.max(0, ...reached.days.filter(d => done.has(d.id)).map(d => d.dayIndex));
  // At least the first three days, so a brand-new player still gets a fair question.
  const upTo = Math.max(3, lastDone + 1);
  const from = kind === 'pirate' ? Math.max(1, upTo - 4) : 1;
  const level = LEVELS.find(l => l.id === reached.level)?.name ?? '';
  const full = lessonsNow()?.getLessonRoadmap(reached.id);
  if (!full) return null; // still loading: the built-in questions stand in
  const pool: CodeQuestion[] = [];
  for (const d of full.days) {
    if (d.dayIndex < from || d.dayIndex > upTo) continue;
    for (const t of d.tasks) {
      const c = t.content;
      if (c.type === 'quiz' && c.options.length >= 2 && c.options.length <= 4 && c.prompt + c.code !== (not ? not.prompt + not.code : ''))
        pool.push({ prompt: c.prompt, code: c.code, options: c.options, answer: c.answer, explain: c.explain, from: `${reached.title.split(' in ')[0]} · ${level}, day ${d.dayIndex}` });
    }
  }
  return pool.length ? shuffled(pool[Math.floor(Math.random() * pool.length)]) : null;
}

// ───────────── Live positions (mutated every frame by the 3D scene) ─────────────

export const live = {
  /** Which way the camera looks along the sea, as a compass bearing in radians (0 = north, clockwise). */
  cam: { bearing: 0 },
  hero: { x: 0, z: 0, tx: null as number | null, tz: null as number | null, island: null as string | null, aboard: false },
  boat: { x: 0, z: 0, heading: 0, speed: 0, wx: null as number | null, wz: null as number | null },
};
/** Held steering from the on-screen pad or the keyboard: turn -1..1, thrust 0..1. */
export const input = { turn: 0, thrust: 0 };

/**
 * A pirate war near the player (src/game/pirateWar.ts): the cove defending its waters, the cove
 * whose ship sailed in, and whether that ship was chasing the player (who has just been rescued).
 */
export interface War { home: string; raider: string; rescue: boolean }

interface VoyageState {
  phase: VoyagePhase;
  dest: string | null;
  lang: QLang;
  question: CodeQuestion | null;
  picked: number | null;
  landingAt: string | null;
  chased: boolean;
  /** The pirate cove whose ship caught you, and how many wrong answers you've given them. */
  captor: string | null;
  misses: number;
  /** Coins the pirates grabbed the moment they caught you. */
  stolen: number;
  /** The nearest pirate war in sight while sailing. */
  war: War | null;
  begin: (dest: string | null, lang: QLang) => void;
  reachDock: () => void;
  choose: (i: number) => void;
  next: () => void;
  caught: (captor?: string) => void;
  offerLanding: (id: string) => void;
  keepSailing: () => void;
  end: () => void;
  setChased: (b: boolean) => void;
  setWar: (w: War | null) => void;
}

export const useVoyage = create<VoyageState>()((set, get) => ({
  phase: 'idle', dest: null, lang: 'python', question: null, picked: null, landingAt: null, chased: false, captor: null, misses: 0, stolen: 0, war: null,
  // The dock question comes from the player's course: start fetching the lessons while they walk there.
  begin: (dest, lang) => { loadLessons().catch(() => {}); set({ phase: 'toDock', dest, lang, question: null, picked: null, landingAt: null }); },
  reachDock: () => { if (get().phase === 'toDock') set({ phase: 'unlock', question: courseQuestion('dock') ?? pick(DOCK[get().lang]), picked: null }); },
  choose: i => { if (get().picked === null) set({ picked: i }); },
  next: () => {
    const { phase, question, picked, lang } = get();
    const right = question && picked === question.answer;
    if (phase === 'unlock') set(right ? { phase: 'sailing', question: null, picked: null } : { question: courseQuestion('dock', question) ?? pick(DOCK[lang], question), picked: null });
    // The pirates don't let go until you get one right: a wrong answer means another question.
    else if (phase === 'caught') set(right ? { phase: 'sailing', question: null, picked: null, captor: null, misses: 0 }
      : { question: courseQuestion('pirate', question) ?? pick(PIRATE[lang], question), picked: null, misses: get().misses + 1 });
  },
  caught: captor => {
    if (get().phase !== 'sailing') return;
    // The first thing pirates do: grab a share of your coins (see pirateLoot).
    const p = useProgress.getState(), stolen = p.takeGold(pirateLoot(coinBalance(p.gold, p.shop ?? [])));
    set({ phase: 'caught', question: courseQuestion('pirate') ?? pick(PIRATE[get().lang]), picked: null, chased: false, captor: captor ?? null, misses: 0, stolen });
  },
  offerLanding: id => { if (get().phase === 'sailing') set({ phase: 'landing', landingAt: id }); },
  keepSailing: () => set({ phase: 'sailing' }),
  end: () => set({ phase: 'idle', dest: null, question: null, picked: null, landingAt: null, chased: false, captor: null, misses: 0, stolen: 0, war: null }),
  setChased: b => { if (get().chased !== b) set({ chased: b }); },
  setWar: w => {
    const was = get().war;
    if (was === w || (was && w && was.home === w.home && was.raider === w.raider && was.rescue === w.rescue)) return;
    set({ war: w });
  },
}));

/**
 * What the sea chart (compass and minimap) shows: every island, the harbour and the pirate
 * coves, filled in by the 3D scene. North is -z (up the screen in the default view).
 */
export interface ChartMark { id: string; name: string; short: string; color: string; x: number; z: number; r: number; kind: 'island' | 'hub' | 'cove' }
export const chart = { marks: [] as ChartMark[] };

/** Compass bearing (radians, 0 = north, clockwise) of a direction on the sea. */
export const bearingOf = (dx: number, dz: number) => Math.atan2(dx, -dz);
/** Compass bearing the boat is pointing (its heading is measured from +x, anticlockwise). */
export const boatBearing = (heading: number) => Math.PI / 2 - heading;

/**
 * Every other boat on the water (ferries, passing ships, pirate ships), refreshed each frame by
 * whoever moves them. When the player's boat bumps one, it sets `bumped` and that boat's owner
 * turns it around. A pirate ship that is boarding the player has `r` 0 (it can't be bumped).
 */
export interface Traffic { x: number; z: number; r: number; bumped: boolean }
export const traffic: Record<string, Traffic> = {};

/** Where every pirate war is being fought right now (the middle of each fight), for the sea chart. */
export const wars: { x: number; z: number }[] = [];

// Development builds only: lets automated tests steer the boat (never present on the live site).
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
  (window as unknown as { __bbVoyage: unknown }).__bbVoyage = { live, input, useVoyage, traffic, wars };
}
