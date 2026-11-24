/**
 * Code execution for lessons. Everything runs on the device, sandboxed:
 *   Python      → Pyodide in a Web Worker
 *   JavaScript  → a Web Worker with a captured console
 *   HTML / CSS  → a sandboxed <iframe> (no same-origin access) that reports DOM checks
 * A run that takes too long is killed by terminating the worker.
 */
import type { Language } from '../engine';
import { gradeStdout, normalizeOutput } from '../content/grade.ts';
import type { DomTest, StdoutTest } from '../content/types.ts';
import type { RunResult } from './harness.ts';

export interface TestOutcome {
  label: string; passed: boolean;
  /** What the code printed (stdout tests) or what was found (DOM tests). */
  got: string; expect: string; error: string | null;
  timedOut?: boolean; skipped?: boolean;
}

export const RUNNABLE: ReadonlySet<Language> = new Set<Language>(['python', 'js']);
const TIME_LIMIT_MS = 8000;

// ─────────────────────── Worker pool (one per language) ───────────────────────

/** One worker per runtime. Lessons use python and js; the compiler adds sql and lua. */
export type Kind = 'python' | 'js' | 'sql' | 'lua';
interface Reply extends RunResult { id: number; ready?: boolean; fatal?: boolean }

class Runner {
  private worker: Worker | null = null;
  private nextId = 1;
  private waiting = new Map<number, (r: Reply) => void>();
  private warm: Promise<void> | null = null;
  constructor(private kind: Kind) {}

  private spawn(): Worker {
    // Literal `new Worker(new URL(...))` calls so the bundler emits each worker file.
    const w = this.kind === 'python' ? new Worker(new URL('./py.worker.ts', import.meta.url))
      : this.kind === 'sql' ? new Worker(new URL('./sql.worker.ts', import.meta.url))
      : this.kind === 'lua' ? new Worker(new URL('./lua.worker.ts', import.meta.url))
      : new Worker(new URL('./js.worker.ts', import.meta.url));
    w.onmessage = (e: MessageEvent<Reply>) => { this.waiting.get(e.data.id)?.(e.data); this.waiting.delete(e.data.id); };
    w.onerror = e => { this.fail(e.message || 'The code runner crashed.'); };
    return w;
  }

  private fail(message: string) {
    for (const [id, done] of this.waiting) done({ id, stdout: '', error: message, fatal: true });
    this.waiting.clear();
    this.worker?.terminate();
    this.worker = null;
    this.warm = null;
  }

  private send(msg: object): Promise<Reply> {
    this.worker ??= this.spawn();
    const id = this.nextId++;
    return new Promise(resolve => { this.waiting.set(id, resolve); this.worker!.postMessage({ id, ...msg }); });
  }

  /** Loads the runtime (downloads Python, SQLite or Lua on first use; JavaScript needs nothing). */
  ready(): Promise<void> {
    if (this.kind === 'js') return Promise.resolve();
    this.warm ??= this.send({ type: 'warm' }).then(r => { if (r.fatal) { this.warm = null; throw new Error(r.error ?? 'The runtime failed to load'); } });
    return this.warm;
  }

  async run(code: string, stdin: string): Promise<RunResult & { timedOut?: boolean }> {
    await this.ready();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<'timeout'>(res => { timer = setTimeout(() => res('timeout'), TIME_LIMIT_MS); });
    const reply = await Promise.race([this.send({ type: 'run', code, stdin }), timeout]);
    clearTimeout(timer);
    if (reply === 'timeout') {
      this.fail('Stopped');           // kill the stuck worker; the next run starts a fresh one
      return { stdout: '', error: `Stopped after ${TIME_LIMIT_MS / 1000} seconds. Look for a loop that never ends, or a faster approach.`, timedOut: true };
    }
    return reply;
  }
}

const runners: Partial<Record<Kind, Runner>> = {};
/** The shared worker for a runtime (used by the compiler page). */
export const runtime = (kind: Kind): Runner => (runners[kind] ??= new Runner(kind));
const runnerFor = (lang: Language): Runner => {
  const kind: Kind = lang === 'python' ? 'python' : 'js';
  return (runners[kind] ??= new Runner(kind));
};

/** Start downloading the Python runtime early, so the first Run isn't slow. Safe to call often. */
export function warmUp(lang: Language): Promise<void> {
  return RUNNABLE.has(lang) ? runnerFor(lang).ready() : Promise.resolve();
}

/** Runs the learner's code once per test and grades what it prints. */
export async function runCodeTests(lang: Language, code: string, tests: StdoutTest[]): Promise<TestOutcome[]> {
  const runner = runnerFor(lang);
  const out: TestOutcome[] = [];
  let dead = false;
  for (const t of tests) {
    if (dead) { out.push({ label: t.label, passed: false, got: '', expect: t.expect, error: null, skipped: true }); continue; }
    let res: RunResult & { timedOut?: boolean };
    try { res = await runner.run(`${code}\n${t.append ?? ''}`, t.stdin ?? ''); }
    catch (e) { res = { stdout: '', error: e instanceof Error ? e.message : String(e) }; dead = true; }
    if (res.timedOut) dead = true;
    out.push({
      label: t.label, passed: !res.error && gradeStdout(t, res.stdout),
      got: normalizeOutput(res.stdout), expect: normalizeOutput(t.expect), error: res.error, timedOut: res.timedOut,
    });
  }
  return out;
}

// ─────────────────────── HTML / CSS ───────────────────────

/** The page shown in the live preview (and graded): the learner's HTML with their CSS. */
export function previewDoc(html: string, css: string, script = ''): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css.replace(/<\/style/gi, '<\\/style')}</style></head><body>${html}${script}</body></html>`;
}

// Runs inside the sandboxed frame. Kept as a plain string: it is never executed in the app.
const DOM_CHECKER = `
(function (tests, nonce) {
  function norm(s) { return String(s).replace(/\\s+/g, ' ').trim().toLowerCase(); }
  var results = tests.map(function (t) {
    var els = [];
    try { els = Array.prototype.slice.call(document.querySelectorAll(t.selector)); } catch (e) {}
    var ok = t.count != null ? els.length === t.count : els.length > 0;
    var got = els.length + ' found';
    if (ok && t.text != null) {
      ok = els.some(function (el) { return norm(el.textContent).indexOf(norm(t.text)) !== -1; });
      got = els.length ? JSON.stringify(els[0].textContent.trim().slice(0, 60)) : got;
    }
    if (ok && t.style) {
      got = getComputedStyle(els[0]).getPropertyValue(t.style[0]);
      ok = norm(got) === norm(t.style[1]);
    }
    if (ok && t.attr) {
      got = els[0].getAttribute(t.attr[0]);
      ok = t.attr[1] === '*' ? !!(got && got.trim()) : got === t.attr[1];
      got = got == null ? 'missing' : JSON.stringify(got);
    }
    return { passed: ok, got: String(got) };
  });
  parent.postMessage({ bb: nonce, results: results }, '*');
})`;

/** Renders the page in a hidden sandboxed frame and runs the DOM checks inside it. */
export function runDomTests(html: string, css: string, tests: DomTest[]): Promise<TestOutcome[]> {
  const describe = (t: DomTest) => t.style ? `${t.style[0]}: ${t.style[1]}` : t.attr ? `${t.attr[0]}="${t.attr[1] === '*' ? '…' : t.attr[1]}"` : t.count != null ? `${t.count} found` : t.text ?? 'present';
  return new Promise(resolve => {
    const nonce = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');   // scripts, but an opaque origin: no access to the app
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    // Off-screen but rendered, so computed styles are real.
    frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:420px;height:600px;border:0;visibility:hidden';

    const finish = (results: { passed: boolean; got: string }[] | null) => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      resolve(tests.map((t, i) => ({
        label: t.label, passed: results?.[i]?.passed ?? false, got: results?.[i]?.got ?? '', expect: describe(t),
        error: results ? null : 'The page took too long to load.',
      })));
    };
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow || e.data?.bb !== nonce) return;
      finish(e.data.results);
    };
    const timer = setTimeout(() => finish(null), 5000);
    window.addEventListener('message', onMessage);

    const payload = JSON.stringify(tests).replace(/</g, '\\u003c');
    frame.srcdoc = previewDoc(html, css, `<script>${DOM_CHECKER}(${payload}, ${JSON.stringify(nonce)});</script>`);
    document.body.appendChild(frame);
  });
}
