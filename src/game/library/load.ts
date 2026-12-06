/** Loads one language's Library examples on demand, so the page only downloads what is read. */
import type { CodeLang, Example } from './types.ts';

type Examples = Record<string, Example>;
const cache = new Map<CodeLang, Promise<Examples>>();

const LOADERS: Record<CodeLang, () => Promise<Examples>> = {
  python: () => Promise.all([import('./code/python'), import('./code/python2')]).then(([a, b]) => ({ ...a.PYTHON, ...b.PYTHON2 })),
  js: () => Promise.all([import('./code/js'), import('./code/js2')]).then(([a, b]) => ({ ...a.JS, ...b.JS2 })),
  java: () => Promise.all([import('./code/java'), import('./code/java2')]).then(([a, b]) => ({ ...a.JAVA, ...b.JAVA2 })),
  c: () => Promise.all([import('./code/c'), import('./code/c2')]).then(([a, b]) => ({ ...a.C, ...b.C2 })),
  cpp: () => Promise.all([import('./code/cpp'), import('./code/cpp2')]).then(([a, b]) => ({ ...a.CPP, ...b.CPP2 })),
};

export function loadExamples(lang: CodeLang): Promise<Examples> {
  let p = cache.get(lang);
  if (!p) {
    p = LOADERS[lang]();
    p.catch(() => cache.delete(lang));   // a failed download (offline) can be tried again
    cache.set(lang, p);
  }
  return p;
}
