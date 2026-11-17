'use client';
/**
 * Content QA page (not linked from the app): runs every code and web lesson's reference
 * solution AND its starter through the real in-browser runners. A solution must pass all
 * of its tests; a starter must not. `npm test` covers Python and JavaScript in Node; this
 * is the only check that exercises Pyodide, the workers and the HTML/CSS DOM checks.
 */
import { useState } from 'react';
import { ROADMAPS } from '@/game/content/catalog';
import { runCodeTests, runDomTests, RUNNABLE, type TestOutcome } from '@/game/run';

interface Row { id: string; kind: string; solution: boolean; starterFails: boolean; detail: string }

const failing = (o: TestOutcome[]) => o.filter(x => !x.passed).map(x => `${x.label}: ${x.error ?? `got ${x.got}`}`).join(' | ');

export default function ContentCheck() {
  const [rows, setRows] = useState<Row[]>([]);
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle');

  const run = async () => {
    setState('running'); setRows([]);
    for (const r of ROADMAPS) for (const d of r.days) for (const t of d.tasks) {
      const c = t.content;
      let sol: TestOutcome[], start: TestOutcome[];
      if (c.type === 'web') {
        const page = (src: string) => (c.edit === 'html' ? [src, c.css] : [c.html, src]) as [string, string];
        sol = await runDomTests(...page(c.solution), c.tests);
        start = await runDomTests(...page(c.edit === 'html' ? c.html : c.css), c.tests);
      } else if (c.type === 'code' && RUNNABLE.has(r.language)) {
        sol = await runCodeTests(r.language, c.solution, c.tests);
        // Heavy tests are meant to time out on a brute-force starter; don't wait for that here.
        start = await runCodeTests(r.language, c.starter, c.tests.filter(x => !x.heavy));
        if (c.tests.some(x => x.heavy)) start = [...start, { label: 'heavy', passed: false, got: '', expect: '', error: 'skipped' }];
      } else continue;
      const row: Row = { id: t.id, kind: c.type, solution: sol.every(o => o.passed), starterFails: start.some(o => !o.passed), detail: failing(sol) };
      setRows(prev => [...prev, row]);
    }
    setState('done');
  };

  const bad = rows.filter(r => !r.solution || !r.starterFails);
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 font-mono text-sm">
      <h1 className="text-xl font-bold">Content check</h1>
      <button onClick={run} disabled={state === 'running'} className="btn-quest mt-4 !w-auto">{state === 'running' ? 'Running…' : 'Run all lessons'}</button>
      <p id="summary" role="status" className="mt-4">
        {state === 'idle' ? 'Not run yet.' : `${state.toUpperCase()}: ${rows.length} checked, ${bad.length} problem${bad.length === 1 ? '' : 's'}`}
      </p>
      <ul className="mt-3 grid gap-1">
        {rows.map(r => (
          <li key={r.id} className={r.solution && r.starterFails ? 'text-white/60' : 'text-red-300'}>
            {r.solution && r.starterFails ? '✓' : '✗'} {r.id} [{r.kind}]
            {!r.solution && ` solution fails → ${r.detail}`}{!r.starterFails && ' starter already passes'}
          </li>
        ))}
      </ul>
    </main>
  );
}
