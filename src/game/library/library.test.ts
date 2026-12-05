// Runs every Library example and checks it prints exactly what the Library says it prints.
// Python and JavaScript always run; Java runs when a JDK is installed. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXAMPLES, MISSING, topicsFor, WEB_TOPICS, SHELVES, TOPICS } from './index.ts';
import type { CodeLang } from './types.ts';
import { runJs } from '../run/harness.ts';

const tidy = (s: string) => s.replace(/\r\n/g, '\n').replace(/\s+$/, '');
const LANGS: CodeLang[] = ['python', 'js', 'java', 'c', 'cpp'];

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
    const r = spawnSync(python!, ['-c', ex.code], { input: ex.stdin ?? '', encoding: 'utf8' });
    assert.equal(r.status, 0, `python ${id}: ${r.stderr}`);
    assert.equal(tidy(r.stdout), tidy(ex.output), `python ${id}`);
  }
});

test('JavaScript examples print what the Library says (in the Workshop runner)', () => {
  for (const [id, ex] of Object.entries(EXAMPLES.js)) {
    const r = runJs(ex.code, ex.stdin ?? '');
    assert.equal(r.error, null, `js ${id}: ${r.error}`);
    assert.equal(tidy(r.stdout), tidy(ex.output), `js ${id}`);
  }
});

const javac = spawnSync('javac', ['-version']).status === 0;
test('Java examples compile and print what the Library says', { skip: !javac && 'no JDK' }, () => {
  for (const [id, ex] of Object.entries(EXAMPLES.java)) {
    const dir = mkdtempSync(join(tmpdir(), 'bb-java-'));
    try {
      writeFileSync(join(dir, 'Main.java'), ex.code);
      const c = spawnSync('javac', ['-encoding', 'UTF-8', 'Main.java'], { cwd: dir, encoding: 'utf8' });
      assert.equal(c.status, 0, `java ${id} compile: ${c.stderr}`);
      const r = spawnSync('java', ['-cp', dir, 'Main'], { input: ex.stdin ?? '', encoding: 'utf8' });
      assert.equal(r.status, 0, `java ${id}: ${r.stderr}`);
      assert.equal(tidy(r.stdout), tidy(ex.output), `java ${id}`);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});
