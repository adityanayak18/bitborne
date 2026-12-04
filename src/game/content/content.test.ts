// Checks every lesson in the catalog: structure, and that each reference solution really
// passes its own tests (and the starter code doesn't). Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ROADMAPS } from './lessons.ts';
import { ROADMAPS as INDEX, totalTasks } from './catalog.ts';
import { packIndex } from './pack.ts';
import { PACKED } from './index.gen.ts';
import { gradeBlocks, gradeStdout } from './grade.ts';
import type { CodeContent, Content, LessonRoadmap, LessonTask, Step } from './types.ts';
import { PY_HARNESS, runJs } from '../run/harness.ts';

const allTasks = ROADMAPS.flatMap(r => r.days.flatMap(d => d.tasks.map(t => ({ r, d, t }))));

function checkStep(s: Step, where: string) {
  assert.ok(s.prompt.trim(), `${where}: empty prompt`);
  if (s.type === 'quiz') {
    assert.ok(s.options.length >= 2, `${where}: needs options`);
    assert.ok(s.answer >= 0 && s.answer < s.options.length, `${where}: answer out of range`);
    assert.equal(new Set(s.options).size, s.options.length, `${where}: duplicate options`);
    assert.ok(s.explain.trim(), `${where}: missing explanation`);
  } else if (s.type === 'blocks') {
    for (const sol of [s.solution, ...(s.alt ?? [])]) {
      const bank = [...s.tiles];
      for (const tile of sol) {
        const i = bank.indexOf(tile);
        assert.ok(i >= 0, `${where}: solution tile ${JSON.stringify(tile)} is not in the bank`);
        bank.splice(i, 1);
      }
      assert.ok(gradeBlocks(s, sol), `${where}: solution does not grade as correct`);
    }
    assert.ok(s.tiles.length > s.solution.length, `${where}: needs at least one distractor tile`);
  } else {
    const lines = s.code.split('\n').length;
    assert.ok(s.bugLine >= 1 && s.bugLine <= lines, `${where}: bugLine outside the code`);
    assert.ok(s.code.split('\n')[s.bugLine - 1].trim(), `${where}: bugLine points at a blank line`);
  }
}

test('catalog structure', () => {
  const ids = new Set<string>();
  for (const r of ROADMAPS) {
    assert.ok(r.days.length >= 2, `${r.id}: too short`);
    assert.ok(r.days.at(-1)!.isBoss && r.days.at(-1)!.bossSeconds, `${r.id}: last day must be a timed boss`);
    assert.equal(r.days.filter(d => d.isBoss).length, 1, `${r.id}: exactly one boss day`);
    assert.ok(totalTasks(r) > 0);
  }
  for (const { t, d } of allTasks) {
    assert.ok(!ids.has(t.id), `duplicate id ${t.id}`);
    ids.add(t.id);
    assert.equal(t.kind === 'boss', d.isBoss && t.id === d.tasks.at(-1)!.id, `${t.id}: only the boss day's last task is the boss`);
    const c: Content = t.content;
    if (c.type === 'gauntlet') { assert.ok(c.steps.length >= 3, `${t.id}: gauntlet too short`); c.steps.forEach((s, i) => checkStep(s, `${t.id} step ${i + 1}`)); }
    else if (c.type === 'code') { assert.ok(c.tests.length && c.hints.length, `${t.id}: needs tests and hints`); }
    else if (c.type === 'web') { assert.ok(c.tests.length && c.hints.length, `${t.id}: needs tests and hints`); assert.notEqual(c.solution, c.edit === 'html' ? c.html : c.css); }
    else checkStep(c, t.id);
  }
});

// ─────────────── Run every code task's solution and starter ───────────────

interface Job { id: string; label: string; code: string; stdin: string }
const codeTasks = allTasks.filter((x): x is { r: LessonRoadmap; d: typeof x.d; t: LessonTask & { content: CodeContent } } => x.t.content.type === 'code');
const jobsFor = (lang: string, pick: (c: CodeContent) => string): Job[] =>
  codeTasks.filter(x => x.r.language === lang).flatMap(({ t }) =>
    t.content.tests.map(ts => ({ id: t.id, label: ts.label, code: `${pick(t.content)}\n${ts.append ?? ''}`, stdin: ts.stdin ?? '' })));
const testsFor = (lang: string) => codeTasks.filter(x => x.r.language === lang).flatMap(({ t }) => t.content.tests);

function judge(lang: string, run: (jobs: Job[]) => { stdout: string; error: string | null }[]) {
  const tests = testsFor(lang);
  const sol = run(jobsFor(lang, c => c.solution));
  jobsFor(lang, c => c.solution).forEach((job, i) => {
    assert.equal(sol[i].error, null, `${job.id} "${job.label}": solution crashed: ${sol[i].error}`);
    assert.ok(gradeStdout(tests[i], sol[i].stdout), `${job.id} "${job.label}": solution printed ${JSON.stringify(sol[i].stdout)}, expected ${JSON.stringify(tests[i].expect)}`);
  });
  // The starter must fail at least one test, or the task is already solved. Heavy tests
  // aren't run against the starter: brute-force starters are meant to time out on them.
  const light = (keep: Job[]) => keep.filter((_, i) => !tests[i].heavy);
  const lightTests = tests.filter(t => !t.heavy);
  const starterJobs = light(jobsFor(lang, c => c.starter));
  const start = run(starterJobs);
  const passedAll = new Map<string, boolean>();
  for (const { t } of codeTasks.filter(x => x.r.language === lang)) passedAll.set(t.id, !t.content.tests.some(ts => ts.heavy));
  starterJobs.forEach((job, i) => {
    const ok = !start[i].error && gradeStdout(lightTests[i], start[i].stdout);
    passedAll.set(job.id, passedAll.get(job.id)! && ok);
  });
  for (const [id, ok] of passedAll) assert.ok(!ok, `${id}: the starter code already passes every test`);
}

test('JavaScript solutions pass their tests', () => {
  judge('js', jobs => jobs.map(j => runJs(j.code)));
});

const python = ['python', 'python3', 'py'].find(cmd => spawnSync(cmd, ['--version']).status === 0);

test('Python solutions pass their tests', { skip: python ? false : 'no Python interpreter on this machine' }, () => {
  const driver = `${PY_HARNESS}
import json
jobs = json.loads(sys.stdin.read())
real = sys.stdout
res = []
for j in jobs:
    o, e = __bb_run(j["code"], j["stdin"])
    res.append({"stdout": o, "error": e})
real.write(json.dumps(res))
`;
  judge('python', jobs => {
    const p = spawnSync(python!, ['-I', '-c', driver], { input: JSON.stringify(jobs), encoding: 'utf8', maxBuffer: 1 << 26 });
    assert.equal(p.status, 0, p.stderr);
    return JSON.parse(p.stdout);
  });
});

test('every track: at least 7 days, each with a lesson and at least 10 tasks', () => {
  assert.equal(ROADMAPS.length, 28);
  // Deepened tracks: longer, with the original days keeping their ids.
  // Tracks already deepened to 14 days.
  for (const id of ['python-beginner', 'python-intermediate', 'python-advanced', 'python-master', 'js-beginner', 'js-intermediate', 'js-advanced', 'js-master', 'html-beginner', 'html-intermediate', 'html-advanced', 'html-master', 'css-beginner', 'css-intermediate', 'css-advanced', 'css-master', 'c-beginner', 'c-intermediate', 'c-advanced', 'c-master', 'cpp-beginner', 'cpp-intermediate', 'cpp-advanced', 'cpp-master', 'java-beginner', 'java-intermediate', 'java-advanced', 'java-master']) assert.equal(ROADMAPS.find(r => r.id === id)!.days.length, 14, `${id}: should be 14 days`);
  const py = ROADMAPS.find(r => r.id === 'python-beginner')!;
  assert.deepEqual(py.days.slice(0, 3).map(d => d.id.slice(-3)), ['d01', 'd02', 'd03']);
  assert.equal(py.days.at(-1)!.id, 'python-beginner:d07');
  for (const r of ROADMAPS) {
    assert.ok(r.days.length >= 7, `${r.id}: should have at least 7 days`);
    assert.equal(new Set(r.days.map(d => d.id)).size, r.days.length, `${r.id}: two days share an id`);
    assert.equal(new Set(r.days.flatMap(d => d.tasks.map(t => t.id))).size, r.days.flatMap(d => d.tasks).length, `${r.id}: two tasks share an id`);
    for (const d of r.days) {
      assert.ok(d.tasks.length >= 10, `${d.id}: only ${d.tasks.length} tasks`);
      assert.ok((d.lesson?.length ?? 0) >= 3, `${d.id}: needs a lesson of at least 3 slides`);
      for (const [i, sl] of (d.lesson ?? []).entries()) {
        assert.ok(sl.say.trim().length > 10, `${d.id} slide ${i + 1}: empty`);
        const v = sl.visual;
        if (v?.kind === 'trace') {
          const n = v.code.split('\n').length;
          for (const st of v.steps) assert.ok(st.line >= 1 && st.line <= n, `${d.id} slide ${i + 1}: trace line ${st.line} is outside the code`);
        }
        if (v?.kind === 'list' && v.highlight != null) assert.ok(v.highlight < v.items.length, `${d.id} slide ${i + 1}: highlight out of range`);
      }
    }
  }
});

test('the light course index matches the lessons (run `npm run content:index` if not)', () => {
  assert.deepEqual(PACKED, packIndex(ROADMAPS), 'index.gen.ts is out of date');
  assert.deepEqual(INDEX, JSON.parse(JSON.stringify(ROADMAPS.map(r => ({
    id: r.id, language: r.language, level: r.level, title: r.title, summary: r.summary,
    days: r.days.map(d => ({
      id: d.id, dayIndex: d.dayIndex, title: d.title, isBoss: d.isBoss, ...(d.bossSeconds ? { bossSeconds: d.bossSeconds } : {}),
      tasks: d.tasks.map(t => ({ id: t.id, kind: t.kind, title: t.title, xpReward: t.xpReward, ...(t.parSeconds ? { parSeconds: t.parSeconds } : {}) })),
    })),
  })))));
});
