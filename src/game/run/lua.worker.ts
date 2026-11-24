/**
 * Lua runner: Lua 5.4 compiled to WebAssembly (wasmoon) inside a Web Worker.
 * print() is captured, and io.read() reads lines from the provided input.
 */
export {}; // a module, so these names don't clash with the other workers

const VERSION = '1.16.0';
const CDN = `https://cdn.jsdelivr.net/npm/wasmoon@${VERSION}`;

interface LuaEngine {
  global: { set(name: string, value: unknown): void; close(): void };
  doString(code: string): Promise<unknown>;
}
interface LuaFactory { createEngine(): Promise<LuaEngine> }

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<{ id: number; type: 'warm' | 'run'; code?: string; stdin?: string }>) => void) | null;
  postMessage(msg: unknown): void;
};

let booting: Promise<LuaFactory> | null = null;
const boot = () => (booting ??= (async () => {
  const mod = await import(/* webpackIgnore: true */ `${CDN}/+esm`) as { LuaFactory: new (wasmUri?: string) => LuaFactory };
  return new mod.LuaFactory(`${CDN}/dist/glue.wasm`);
})());

const show = (v: unknown) => (v === null || v === undefined ? 'nil' : typeof v === 'object' ? (Array.isArray(v) ? 'table' : 'table') : String(v));

ctx.onmessage = async e => {
  const { id, type, code = '', stdin = '' } = e.data;
  try {
    const factory = await boot();
    if (type === 'warm') { ctx.postMessage({ id, ready: true }); return; }
    const lua = await factory.createEngine();
    const out: string[] = [];
    const feed = stdin.length ? stdin.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n') : [];
    try {
      lua.global.set('print', (...args: unknown[]) => { out.push(args.map(show).join('\t')); });
      lua.global.set('__bb_read', () => (feed.length ? feed.shift() : null));
      lua.global.set('__bb_write', (s: unknown) => {
        const text = String(s ?? '');
        if (!out.length) out.push('');
        const parts = text.split('\n');
        out[out.length - 1] += parts[0];
        for (const p of parts.slice(1)) out.push(p);
      });
      // io.read / io.write backed by the captured streams.
      await lua.doString(`
        io.read = function(fmt)
          local line = __bb_read()
          if line == nil then return nil end
          if fmt == "n" or fmt == "*n" then return tonumber(line) end
          return line
        end
        io.write = function(...)
          for _, v in ipairs({...}) do __bb_write(tostring(v)) end
        end
      `);
      await lua.doString(code);
      ctx.postMessage({ id, stdout: out.join('\n'), error: null });
    } catch (err) {
      ctx.postMessage({ id, stdout: out.join('\n'), error: err instanceof Error ? err.message : String(err) });
    } finally {
      lua.global.close();
    }
  } catch (err) {
    booting = null;
    ctx.postMessage({ id, stdout: '', error: `Couldn’t start Lua: ${err instanceof Error ? err.message : String(err)}`, fatal: true });
  }
};
