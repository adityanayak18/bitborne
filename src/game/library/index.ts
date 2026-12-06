/**
 * The Library: every coding idea, with theory and an example in each language.
 * This module is the light part (topics, shelves, web topics). The code examples are big, so
 * the page loads one language's worth at a time with `loadExamples` (./load.ts); tests and
 * scripts import them all at once from ./examples.ts.
 */
import type { CodeLang, Shelf, Topic } from './types.ts';
import { SHELVES as BASE_SHELVES, TOPICS as BASE_TOPICS } from './topics.ts';
import { MORE_SHELVES, MORE_TOPICS } from './topics2.ts';
import { WEB_TOPICS as BASE_WEB } from './web.ts';
import { BASE_WEB_SHELF, MORE_WEB_TOPICS, WEB_SHELVES } from './web2.ts';
import type { WebTopic } from './types.ts';

export { WEB_SHELVES } from './web2.ts';
const webRank = (t: WebTopic) => WEB_SHELVES[t.lang].findIndex(s => s.title === t.shelf);
/** Every HTML and CSS topic, each on its shelf, in shelf order. */
export const WEB_TOPICS: WebTopic[] = [...BASE_WEB.map(t => ({ ...t, shelf: BASE_WEB_SHELF[t.id] })), ...MORE_WEB_TOPICS]
  .sort((a, b) => webRank(a) - webRank(b));

export type { CodeLang, Example, Shelf, Topic, WebTopic } from './types.ts';
export { TRY_KEY } from './try.ts';

/** Shelves in reading order: basics first, the deeper version of each idea right after it. */
const ORDER = ['start', 'decide', 'repeat', 'collect', 'text', 'ds', 'func', 'func2', 'objects', 'objects2',
  'safe', 'programs', 'async', 'algo', 'algo2', 'memory', 'memory2'];
const shelfRank = (id: string) => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i; };

export const SHELVES: Shelf[] = [...BASE_SHELVES, ...MORE_SHELVES].sort((a, b) => shelfRank(a.id) - shelfRank(b.id));
/** Every topic, grouped by shelf (the sort is stable, so each shelf keeps its own order). */
export const TOPICS: Topic[] = [...BASE_TOPICS, ...MORE_TOPICS].sort((a, b) => shelfRank(a.shelf) - shelfRank(b.shelf));
export const topicById = (id: string) => TOPICS.find(t => t.id === id);

/** The topics that exist in a language (pointers are only for C and C++). */
export const topicsFor = (lang: CodeLang) => TOPICS.filter(t => !t.only || t.only.includes(lang));

/** Ideas a language simply doesn't have, and what to say instead of an example. */
export const MISSING: Partial<Record<CodeLang, Record<string, string>>> = {
  c: { inheritance: 'C has no classes, so it has no inheritance either. C++ added both on top of C: switch to C++ to see an example.' },
};
