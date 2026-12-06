/**
 * Fills in the `output: ''` of Library examples by running them, so outputs are never typed by
 * hand. Python, JavaScript and Java run locally; C, C++ and newer Java run on Compiler Explorer
 * (godbolt.org), which receives only the example programs.
 *
 *   node --experimental-strip-types scripts/library-fill.ts src/game/library/code/python2.ts
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runJs } from '../src/game/run/harness.ts';
import type { Example } from '../src/game/library/types.ts';

const file = resolve(process.argv[2]);
const mod = await import(pathToFileURL(file).href);
const set: Record<string, Example> = Object.values(mod)[0] as Record<string, Example>;
const lang = /python/.test(file) ? 'python' : /java/.test(file) ? 'java' : /cpp/.test(file) ? 'cpp' : /\bc2?\.ts$/.test(file) ? 'c' : 'js';

async function godbolt(compiler: string, args: string, code: string, stdin = '') {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(`https://godbolt.org/api/compiler/${compiler}/compile`, {
        method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ source: code, options: { userArguments: args, executeParameters: { args: [], stdin }, compilerOptions: { executorRequest: true }, filters: { execute: true } } }),
      });
      if (res.ok) {
        const j = await res.json() as any;
        const build = (j.buildResult?.stderr ?? []).map((l: any) => l.text).join('\n');
        return { ok: j.code === 0, out: (j.stdout ?? []).map((l: any) => l.text).join('\n'), err: build + (j.stderr ?? []).map((l: any) => l.text).join('\n') };
      }
    } catch { /* retry */ }
    await new Promise(r => setTimeout(r, 4000));
  }
  return { ok: false, out: '', err: 'godbolt unreachable' };
}

function inDir<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), 'bb-lib-'));
  try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function run(ex: Example): Promise<{ ok: boolean; out: string; err: string }> {
  if (lang === 'python') return inDir(dir => { const r = spawnSync('python', ['-c', ex.code], { cwd: dir, env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, input: ex.stdin ?? '', encoding: 'utf8' }); return { ok: r.status === 0, out: r.stdout, err: r.stderr }; });
  if (lang === 'js') {
    if (ex.node) return inDir(dir => { const r = spawnSync('node', ['-e', ex.code], { cwd: dir, input: ex.stdin ?? '', encoding: 'utf8' }); return { ok: r.status === 0, out: r.stdout, err: r.stderr }; });
    const r = runJs(ex.code, ex.stdin ?? ''); return { ok: !r.error, out: r.stdout, err: r.error ?? '' };
  }
  if (lang === 'java' && !ex.java) return inDir(dir => {
    writeFileSync(join(dir, 'Main.java'), ex.code);
    const c = spawnSync('javac', ['-encoding', 'UTF-8', 'Main.java'], { cwd: dir, encoding: 'utf8' });
    if (c.status !== 0) return { ok: false, out: '', err: c.stderr };
    const r = spawnSync('java', ['-cp', dir, 'Main'], { cwd: dir, input: ex.stdin ?? '', encoding: 'utf8' });
    return { ok: r.status === 0, out: r.stdout, err: r.stderr };
  });
  if (lang === 'java') return godbolt('java2100', '', ex.code.replace('public class Main', 'class Main'), ex.stdin);
  return lang === 'c' ? godbolt('cg132', '-std=c11 -Wall -Wextra -pthread', ex.code, ex.stdin) : godbolt('g132', '-std=c++20 -Wall -Wextra -pthread', ex.code, ex.stdin);
}

let src = readFileSync(file, 'utf8');
let failed = 0;
for (const [id, ex] of Object.entries(set)) {
  const r = await run(ex);
  const out = r.out.replace(/\r\n/g, '\n').replace(/\s+$/, '');
  if (!r.ok || /warning/i.test(r.err)) { failed++; console.log(`${r.ok ? 'WARN' : 'FAIL'} ${id}\n${r.err.slice(0, 800)}\n${out.slice(0, 300)}`); if (!r.ok) continue; }
  const start = src.search(new RegExp(`\n  ['"]?${id}['"]?: \{`));
  if (start < 0) { console.log(`can't find ${id}`); failed++; continue; }
  const m = /output: ('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"),/.exec(src.slice(start));
  if (!m) { console.log(`no output field for ${id}`); failed++; continue; }
  const at = start + m.index;
  src = src.slice(0, at) + `output: ${JSON.stringify(out)},` + src.slice(at + m[0].length);
  console.log(`ok ${id}`);
}
writeFileSync(file, src);
console.log(`DONE ${lang}: ${failed} problems`);
