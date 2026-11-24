/**
 * SQL runner: SQLite compiled to WebAssembly (sql.js) inside a Web Worker. Every run starts
 * with a fresh in-memory database, so a script creates its own tables. Each statement that
 * returns rows is printed as a text table.
 */
export {}; // a module, so these names don't clash with the other workers

const CDN = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';

interface QueryResult { columns: string[]; values: unknown[][] }
interface Database { exec(sql: string): QueryResult[]; getRowsModified(): number; close(): void }
interface SqlJs { Database: new () => Database }
declare function importScripts(...urls: string[]): void;
declare function initSqlJs(opts: { locateFile: (file: string) => string }): Promise<SqlJs>;

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<{ id: number; type: 'warm' | 'run'; code?: string }>) => void) | null;
  postMessage(msg: unknown): void;
};

let booting: Promise<SqlJs> | null = null;
const boot = () => (booting ??= (async () => {
  importScripts(`${CDN}sql-wasm.js`);
  return initSqlJs({ locateFile: f => `${CDN}${f}` });
})());

const cell = (v: unknown) => (v === null ? 'NULL' : v instanceof Uint8Array ? `<blob ${v.length} bytes>` : String(v));

/** A plain-text table like the sqlite3 shell's box mode. */
function table({ columns, values }: QueryResult): string {
  const rows = values.map(r => r.map(cell));
  const width = columns.map((c, i) => Math.max(c.length, ...rows.map(r => r[i].length)));
  const line = (l: string, m: string, r: string) => l + width.map(w => '─'.repeat(w + 2)).join(m) + r;
  const row = (cells: string[]) => '│' + cells.map((c, i) => ` ${c.padEnd(width[i])} `).join('│') + '│';
  return [line('┌', '┬', '┐'), row(columns), line('├', '┼', '┤'), ...rows.map(row), line('└', '┴', '┘'),
    `${rows.length} row${rows.length === 1 ? '' : 's'}`].join('\n');
}

ctx.onmessage = async e => {
  const { id, type, code = '' } = e.data;
  try {
    const SQL = await boot();
    if (type === 'warm') { ctx.postMessage({ id, ready: true }); return; }
    const db = new SQL.Database();
    try {
      const results = db.exec(code);
      const changed = db.getRowsModified();
      const stdout = results.length
        ? results.map(table).join('\n\n')
        : `Done. ${changed} row${changed === 1 ? '' : 's'} changed by the last statement.`;
      ctx.postMessage({ id, stdout, error: null });
    } catch (err) {
      ctx.postMessage({ id, stdout: '', error: err instanceof Error ? err.message : String(err) });
    } finally {
      db.close();
    }
  } catch (err) {
    booting = null;
    ctx.postMessage({ id, stdout: '', error: `Couldn’t start SQL: ${err instanceof Error ? err.message : String(err)}`, fatal: true });
  }
};
