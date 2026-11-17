/**
 * Python runner: Pyodide (CPython compiled to WebAssembly) inside a Web Worker, so learner
 * code never runs on the main thread and an infinite loop can be killed by terminating the
 * worker. The runtime is downloaded once from the CDN and then served from the HTTP cache.
 */
import { PY_HARNESS } from './harness.ts';

const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';

interface PyProxy { toJs(): unknown; destroy(): void }
interface Pyodide { runPython(code: string): unknown; globals: { get(name: string): (code: string, stdin: string) => PyProxy } }
declare function importScripts(...urls: string[]): void;
declare function loadPyodide(opts: { indexURL: string }): Promise<Pyodide>;

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<{ id: number; type: 'warm' | 'run'; code?: string; stdin?: string }>) => void) | null;
  postMessage(msg: unknown): void;
};

let booting: Promise<Pyodide> | null = null;
function boot() {
  booting ??= (async () => {
    importScripts(`${CDN}pyodide.js`);
    const py = await loadPyodide({ indexURL: CDN });
    py.runPython(PY_HARNESS);
    return py;
  })();
  return booting;
}

ctx.onmessage = async e => {
  const { id, type, code = '', stdin = '' } = e.data;
  try {
    const py = await boot();
    if (type === 'warm') { ctx.postMessage({ id, ready: true }); return; }
    const result = py.globals.get('__bb_run')(code, stdin);
    const [stdout, error] = result.toJs() as [string, string | null | undefined];
    result.destroy();
    ctx.postMessage({ id, stdout, error: error ?? null });
  } catch (err) {
    booting = null; // let the next message retry the download
    ctx.postMessage({ id, stdout: '', error: `Couldn’t start Python: ${err instanceof Error ? err.message : String(err)}`, fatal: true });
  }
};
