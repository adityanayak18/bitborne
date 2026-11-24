/** JavaScript runner: runs learner code in a Web Worker with a captured console. */
import { runJs } from './harness.ts';

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<{ id: number; code: string; stdin?: string }>) => void) | null;
  postMessage(msg: unknown): void;
};

ctx.onmessage = e => {
  const { id, code, stdin = '' } = e.data;
  ctx.postMessage({ id, ...runJs(code, stdin) });
};
