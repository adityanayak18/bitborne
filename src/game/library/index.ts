/** The Library: every coding idea, with theory and an example in each language. */
import type { CodeLang, Example } from './types.ts';
import { TOPICS } from './topics.ts';
import { PYTHON } from './code/python.ts';
import { JS } from './code/js.ts';
import { JAVA } from './code/java.ts';
import { C } from './code/c.ts';
import { CPP } from './code/cpp.ts';

export { SHELVES, TOPICS, topicById } from './topics.ts';
export { WEB_TOPICS } from './web.ts';
export type { CodeLang, Example, Shelf, Topic, WebTopic } from './types.ts';

export const EXAMPLES: Record<CodeLang, Record<string, Example>> = { python: PYTHON, js: JS, java: JAVA, c: C, cpp: CPP };

/** The topics that exist in a language (pointers are only for C and C++). */
export const topicsFor = (lang: CodeLang) => TOPICS.filter(t => !t.only || t.only.includes(lang));

/** Ideas a language simply doesn't have, and what to say instead of an example. */
export const MISSING: Partial<Record<CodeLang, Record<string, string>>> = {
  c: { inheritance: 'C has no classes, so it has no inheritance either. C++ added both on top of C: switch to C++ to see an example.' },
};
export { TRY_KEY } from './try.ts';
