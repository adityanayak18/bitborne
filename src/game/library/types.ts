/**
 * The Library: a reference shelf of every coding idea in the course, explained simply.
 * Pure data, no React. Each topic is written once (the theory) and shown with an example in
 * whichever language the reader picks. `npm test` runs every Python, JavaScript and Java
 * example and checks it prints exactly the `output` written here.
 */

export type CodeLang = 'python' | 'js' | 'java' | 'c' | 'cpp';

/** A complete program and what it prints. `stdin` is typed in for programs that read input. */
export interface Example { code: string; output: string; stdin?: string; note?: string }

export interface Shelf { id: string; title: string; blurb: string }

export interface Topic {
  id: string;
  shelf: string;
  title: string;
  /** One line: the whole idea in a sentence. */
  idea: string;
  /** How it works, a short paragraph or two. */
  theory: string[];
  /** A picture from everyday life. */
  plain: string;
  /** Where you'd use it. */
  uses: string[];
  /** Mistakes beginners make with it. */
  mistakes: string[];
  /** Only some languages have it (pointers are a C and C++ idea). */
  only?: CodeLang[];
}

/** HTML and CSS topics show a live page instead of printed output. */
export interface WebTopic {
  id: string;
  lang: 'html' | 'css';
  title: string;
  idea: string;
  theory: string[];
  plain: string;
  uses: string[];
  mistakes: string[];
  html: string;
  css?: string;
}
