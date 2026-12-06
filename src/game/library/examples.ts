/** Every Library example in every language, all at once. For tests and scripts; the page uses ./load.ts. */
import type { CodeLang, Example } from './types.ts';
import { PYTHON } from './code/python.ts';
import { PYTHON2 } from './code/python2.ts';
import { JS } from './code/js.ts';
import { JS2 } from './code/js2.ts';
import { JAVA } from './code/java.ts';
import { JAVA2 } from './code/java2.ts';
import { C } from './code/c.ts';
import { C2 } from './code/c2.ts';
import { CPP } from './code/cpp.ts';
import { CPP2 } from './code/cpp2.ts';

export const EXAMPLES: Record<CodeLang, Record<string, Example>> = {
  python: { ...PYTHON, ...PYTHON2 },
  js: { ...JS, ...JS2 },
  java: { ...JAVA, ...JAVA2 },
  c: { ...C, ...C2 },
  cpp: { ...CPP, ...CPP2 },
};
