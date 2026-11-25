/**
 * The Compiler page's languages: what each one is called, its starter program, and how
 * it runs. Everything marked `ready` runs on the player's device, inside Bitborne:
 *
 *   Python      Pyodide (WebAssembly) in a worker
 *   JavaScript  a sandboxed worker
 *   TypeScript  types stripped in the page (Sucrase), then run as JavaScript
 *   HTML/CSS    a sandboxed live preview frame
 *   SQL         SQLite (WebAssembly) in a worker
 *   Lua         Lua 5.4 (WebAssembly) in a worker
 *
 * C, C++ and Java need a real compiler. They will run on Bitborne's compile server
 * (`server: true`), which is the next step; until then they show as "coming soon".
 */
import type { EditorLanguage } from '@/components/lesson/CodeEditor';
import { runtime, type Kind } from './index';

export type PlayLang = 'python' | 'javascript' | 'typescript' | 'html' | 'sql' | 'lua' | 'c' | 'cpp' | 'java';

export interface PlayLanguage {
  id: PlayLang;
  name: string;
  glyph: string;
  color: string;
  file: string;
  editor: EditorLanguage;
  /** Runs today. False: shown in the menu as "coming soon". */
  ready: boolean;
  /** Needs Bitborne's compile server. */
  server?: boolean;
  /** HTML shows a live page instead of text output. */
  preview?: boolean;
  /** Reads typed input (stdin). */
  stdin: boolean;
  starter: string;
}

export const PLAY_LANGUAGES: PlayLanguage[] = [
  {
    id: 'python', name: 'Python', glyph: 'Py', color: '#ffd23f', file: 'main.py', editor: 'python', ready: true, stdin: true,
    starter: `# Online Python compiler: write code, then press Run (or Ctrl + Enter).
name = input("What's your name? ")
print(f"Hey {name}, welcome to Bitborne!")

for level in range(1, 4):
    print("Level", level, "unlocked" + "!" * level)
`,
  },
  {
    id: 'javascript', name: 'JavaScript', glyph: 'JS', color: '#ff7a1a', file: 'main.js', editor: 'js', ready: true, stdin: true,
    starter: `// Online JavaScript compiler. prompt() reads a line from the Input box.
const name = prompt() ?? "coder";
console.log(\`Hey \${name}, welcome to Bitborne!\`);

const squares = [1, 2, 3, 4, 5].map(n => n * n);
console.log("Squares:", squares.join(", "));
`,
  },
  {
    id: 'typescript', name: 'TypeScript', glyph: 'TS', color: '#ff9a52', file: 'main.ts', editor: 'ts', ready: true, stdin: true,
    starter: `// Online TypeScript compiler. Types are checked by you, then the code runs.
interface Player { name: string; xp: number }

const players: Player[] = [
  { name: "Ada", xp: 1200 },
  { name: "Linus", xp: 950 },
];

const best = players.reduce((a, b) => (a.xp >= b.xp ? a : b));
console.log(\`Top player: \${best.name} with \${best.xp} XP\`);
`,
  },
  {
    id: 'html', name: 'HTML / CSS', glyph: '<>', color: '#ff4d2e', file: 'index.html', editor: 'html', ready: true, preview: true, stdin: false,
    starter: `<!-- Live HTML, CSS and JavaScript. Press Run to refresh the preview. -->
<style>
  body { font-family: system-ui; background: #0f0c0a; color: #fff3dc; display: grid; place-items: center; height: 100vh; margin: 0; }
  button { font: inherit; font-weight: 800; padding: 12px 22px; border-radius: 14px; border: 2px solid #000; background: #c8ff2e; box-shadow: 0 5px 0 #5d7a00; cursor: pointer; }
</style>

<main>
  <h1>Hello, Bitborne 👋</h1>
  <button onclick="count.textContent = Number(count.textContent) + 1">Clicked <span id="count">0</span> times</button>
</main>

<script>
  console.log("The page loaded!");
</script>
`,
  },
  {
    id: 'sql', name: 'SQL', glyph: 'SQL', color: '#2ee6a6', file: 'query.sql', editor: 'sql', ready: true, stdin: false,
    starter: `-- Online SQL (SQLite). Each run starts with a fresh, empty database.
CREATE TABLE players (name TEXT, language TEXT, xp INTEGER);

INSERT INTO players VALUES
  ('Ada', 'Python', 1200),
  ('Linus', 'C', 950),
  ('Grace', 'Java', 1400);

SELECT name, language, xp FROM players ORDER BY xp DESC;
`,
  },
  {
    id: 'lua', name: 'Lua', glyph: 'Lua', color: '#c8ff2e', file: 'main.lua', editor: 'lua', ready: true, stdin: true,
    starter: `-- Online Lua compiler. io.read() reads a line from the Input box.
local name = io.read() or "coder"
print("Hey " .. name .. ", welcome to Bitborne!")

for i = 1, 3 do
  print("Combo x" .. i)
end
`,
  },
  {
    id: 'c', name: 'C', glyph: 'C', color: '#c8ff2e', file: 'main.c', editor: 'cpp', ready: false, server: true, stdin: true,
    starter: `#include <stdio.h>

int main(void) {
    printf("Hello, Bitborne!\\n");
    return 0;
}
`,
  },
  {
    id: 'cpp', name: 'C++', glyph: 'C+', color: '#fff3dc', file: 'main.cpp', editor: 'cpp', ready: false, server: true, stdin: true,
    starter: `#include <iostream>

int main() {
    std::cout << "Hello, Bitborne!" << std::endl;
    return 0;
}
`,
  },
  {
    id: 'java', name: 'Java', glyph: 'Jv', color: '#ff4fa3', file: 'Main.java', editor: 'java', ready: false, server: true, stdin: true,
    starter: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Bitborne!");
    }
}
`,
  },
];

export const playLanguage = (id: string | null | undefined) => PLAY_LANGUAGES.find(l => l.id === id) ?? PLAY_LANGUAGES[0];

export interface PlayResult { stdout: string; error: string | null; ms: number; timedOut?: boolean }

const KIND: Partial<Record<PlayLang, Kind>> = { python: 'python', javascript: 'js', typescript: 'js', sql: 'sql', lua: 'lua' };

/** Starts downloading a language's runtime so the first Run is quick. */
export function warmLanguage(id: PlayLang): Promise<void> {
  const kind = KIND[id];
  return kind ? runtime(kind).ready() : Promise.resolve();
}

/** TypeScript → JavaScript by removing the types (no type checking, like most online playgrounds). */
async function stripTypes(code: string): Promise<string> {
  const { transform } = await import('sucrase');
  return transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
}

/** Runs a program and returns what it printed. HTML is handled by the preview frame instead. */
export async function runProgram(id: PlayLang, code: string, stdin: string): Promise<PlayResult> {
  const kind = KIND[id];
  if (!kind) return { stdout: '', error: 'This language isn’t available yet.', ms: 0 };
  // Time the program, not the one-off download of the language itself.
  await runtime(kind).ready().catch(() => {});
  const t0 = performance.now();
  let source = code;
  if (id === 'typescript') {
    try { source = await stripTypes(code); }
    catch (e) { return { stdout: '', error: e instanceof Error ? e.message : String(e), ms: 0 }; }
  }
  const res = await runtime(kind).run(source, stdin);
  return { ...res, ms: Math.round(performance.now() - t0) };
}

/** The page shown in the HTML preview. console.log inside it is forwarded to the output panel. */
export function htmlPreviewDoc(code: string, nonce: string): string {
  const bridge = `<script>(function(){var n=${JSON.stringify(nonce)};function send(k,a){try{parent.postMessage({bb:n,kind:k,text:Array.prototype.map.call(a,function(v){try{return typeof v==='string'?v:JSON.stringify(v)}catch(e){return String(v)}}).join(' ')},'*')}catch(e){}}
['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o&&o.apply(console,arguments)}});
window.addEventListener('error',function(e){send('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')])});})();<\/script>`;
  return /<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + bridge) : bridge + code;
}
