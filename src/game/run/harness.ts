/**
 * Language harnesses, shared by the in-browser workers and the content tests so both
 * grade code exactly the same way. Pure strings and functions: no DOM, no Node APIs.
 */

/**
 * Python: defines __bb_run(code, stdin) → (stdout, error or None).
 *  • input() reads lines from the provided stdin and does NOT echo its prompt, so expected
 *    output never depends on the wording of a prompt.
 *  • Errors come back as one friendly line with the line number in the learner's code.
 */
export const PY_HARNESS = `
import sys, io, traceback

def __bb_run(code, stdin):
    out = io.StringIO()
    feed = io.StringIO(stdin)
    def _input(prompt=""):
        line = feed.readline()
        if line == "":
            raise EOFError("input() was called but there is nothing left to read")
        return line.rstrip("\\n")
    scope = {"__name__": "__main__", "input": _input}
    old = sys.stdout
    sys.stdout = out
    err = None
    try:
        exec(compile(code, "main.py", "exec"), scope)
    except SystemExit:
        pass
    except BaseException as e:
        line = None
        if isinstance(e, SyntaxError) and e.filename == "main.py":
            line = e.lineno
        else:
            for frame in traceback.extract_tb(e.__traceback__):
                if frame.filename == "main.py":
                    line = frame.lineno
        msg = traceback.format_exception_only(type(e), e)[-1].strip()
        err = (f"Line {line}: " if line else "") + msg
    finally:
        sys.stdout = old
    return out.getvalue(), err
`;

/** How console.log arguments are turned into text (the same in the worker and in tests). */
export function formatLogArg(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v === undefined) return 'undefined';
  if (typeof v === 'function') return '[Function]';
  if (typeof v === 'object' && v !== null) {
    try { return JSON.stringify(v); } catch { return String(v); }
  }
  return String(v);
}

export interface RunResult { stdout: string; error: string | null }

/**
 * Runs JavaScript with a captured console. Network and worker globals are shadowed so
 * lesson code can't reach outside. Synchronous code only.
 *
 * `prompt()` reads the next line of `stdin` (and returns null when it runs out), so programs
 * that read input work in the compiler the same way `input()` does in Python.
 */
export function runJs(code: string, stdin = ''): RunResult {
  const lines: string[] = [];
  const log = (...args: unknown[]) => { lines.push(args.map(formatLogArg).join(' ')); };
  const fakeConsole = { log, info: log, warn: log, error: log, debug: log, table: log };
  const feed = stdin.length ? stdin.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n') : [];
  const prompt = () => (feed.length ? feed.shift()! : null);
  let error: string | null = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval, no-new-func
    new Function('console', 'prompt', 'fetch', 'XMLHttpRequest', 'WebSocket', 'importScripts', 'self', 'globalThis', 'postMessage',
      `"use strict";\n${code}`)(fakeConsole, prompt);
  } catch (e) {
    error = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  }
  return { stdout: lines.join('\n'), error };
}
