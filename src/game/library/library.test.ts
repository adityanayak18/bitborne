// Runs every Library example and checks it prints exactly what the Library says it prints.
// Python and JavaScript always run; Java runs when a JDK is installed. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MISSING, topicsFor, WEB_SHELVES, WEB_TOPICS, SHELVES, TOPICS } from './index.ts';
import { EXAMPLES } from './examples.ts';
import { PICTURES } from './pictures.ts';
import type { CodeLang, Example } from './types.ts';
import { runJs } from '../run/harness.ts';

const tidy = (s: string) => s.replace(/\r\n/g, '\n').replace(/\s+$/, '');
const LANGS: CodeLang[] = ['python', 'js', 'java', 'c', 'cpp'];
/** Output that changes every run (random numbers) is only checked to run, not compared. */
const same = (out: string, ex: Example, label: string) => { if (!ex.varies) assert.equal(tidy(out), tidy(ex.output), label); };
function inDir<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), 'bb-lib-'));
  try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('every topic has an example (or a reason) in every language', () => {
  for (const lang of LANGS) {
    for (const t of topicsFor(lang)) {
      assert.ok(EXAMPLES[lang][t.id] || MISSING[lang]?.[t.id], `${lang}: no example for ${t.id}`);
    }
    for (const id of Object.keys(EXAMPLES[lang])) assert.ok(TOPICS.some(t => t.id === id), `${lang}: example for unknown topic ${id}`);
  }
  for (const t of TOPICS) {
    assert.ok(SHELVES.some(s => s.id === t.shelf), `${t.id}: unknown shelf`);
    assert.ok(t.theory.length && t.plain && t.uses.length && t.mistakes.length, `${t.id}: missing a section`);
  }
  assert.equal(new Set(TOPICS.map(t => t.id)).size, TOPICS.length, 'duplicate topic ids');
  assert.equal(new Set(WEB_TOPICS.map(t => t.id)).size, WEB_TOPICS.length, 'duplicate web topic ids');
});

const python = spawnSync('python', ['--version']).status === 0 ? 'python' : spawnSync('python3', ['--version']).status === 0 ? 'python3' : null;
test('Python examples print what the Library says', { skip: !python && 'no python' }, () => {
  for (const [id, ex] of Object.entries(EXAMPLES.python)) {
    // In a scratch folder (some examples write files), with UTF-8 output (Windows defaults to cp1252)
    const r = inDir(cwd => spawnSync(python!, ['-c', ex.code], { cwd, env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, input: ex.stdin ?? '', encoding: 'utf8' }));
    assert.equal(r.status, 0, `python ${id}: ${r.stderr}`);
    same(r.stdout, ex, `python ${id}`);
  }
});

test('JavaScript examples print what the Library says (in the Workshop runner)', () => {
  for (const [id, ex] of Object.entries(EXAMPLES.js)) {
    if (ex.node) {   // needs real timers or browser/Node features: run it in Node instead
      const r = inDir(cwd => spawnSync(process.execPath, ['-e', ex.code], { cwd, input: ex.stdin ?? '', encoding: 'utf8' }));
      assert.equal(r.status, 0, `js ${id}: ${r.stderr}`);
      same(r.stdout, ex, `js ${id}`);
      continue;
    }
    const r = runJs(ex.code, ex.stdin ?? '');
    assert.equal(r.error, null, `js ${id}: ${r.error}`);
    same(r.stdout, ex, `js ${id}`);
  }
});

const javac = spawnSync('javac', ['-version']).status === 0;
/** 8 for "1.8.0_202", 21 for "21.0.1". Examples that need a newer Java are skipped. */
const javaVersion = (() => {
  const m = /version "(\d+)(?:\.(\d+))?/.exec(spawnSync('java', ['-version'], { encoding: 'utf8' }).stderr ?? '');
  return !m ? 0 : m[1] === '1' ? Number(m[2]) : Number(m[1]);
})();
test('Java examples compile and print what the Library says', { skip: !javac && 'no JDK' }, () => {
  for (const [id, ex] of Object.entries(EXAMPLES.java)) {
    if ((ex.java ?? 8) > javaVersion) continue;
    const dir = mkdtempSync(join(tmpdir(), 'bb-java-'));
    try {
      writeFileSync(join(dir, 'Main.java'), ex.code);
      const c = spawnSync('javac', ['-encoding', 'UTF-8', 'Main.java'], { cwd: dir, encoding: 'utf8' });
      assert.equal(c.status, 0, `java ${id} compile: ${c.stderr}`);
      const r = spawnSync('java', ['-cp', dir, 'Main'], { cwd: dir, input: ex.stdin ?? '', encoding: 'utf8' });
      assert.equal(r.status, 0, `java ${id}: ${r.stderr}`);
      same(r.stdout, ex, `java ${id}`);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test('every HTML and CSS topic sits on a known shelf and is complete', () => {
  for (const t of WEB_TOPICS) {
    assert.ok(WEB_SHELVES[t.lang].some(s => s.title === t.shelf), `${t.id}: unknown shelf ${t.shelf}`);
    assert.ok(t.theory.length && t.plain && t.uses.length && t.mistakes.length && t.html, `${t.id}: missing a section`);
    // Pictures and files come from this site, so the examples work offline and tell no one else who's reading
    assert.ok(!/(src="|srcset="|url\()https?:/.test(t.html + (t.css ?? '')), `${t.id}: loads something from another site`);
  }
});

test('every picture an HTML or CSS example uses is built in', () => {
  for (const t of WEB_TOPICS) {
    for (const path of (t.html + (t.css ?? '')).match(/\/library\/[\w-]+\.svg/g) ?? []) assert.ok(PICTURES[path], `${t.id}: no picture ${path}`);
  }
});
