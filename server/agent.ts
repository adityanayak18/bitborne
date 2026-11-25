/**
 * Bitborne assistant server ("Byte").
 *
 * A small, stateless HTTP service that holds the Anthropic API key and talks to Claude on
 * the app's behalf. The key can never ship inside the app, so this is the one piece of the
 * assistant that must run on a server.
 *
 *   POST /agent/chat   { messages, context }  →  { content, stop_reason }
 *   GET  /health
 *
 * How a turn works: the app sends the conversation plus a snapshot of the player's
 * progress. Claude answers, or asks to use a tool (switch track, change reminders, open a
 * screen, read the current lesson). Tools run IN THE APP, where the player's data lives;
 * the app sends the results back here and the loop continues. This server never stores
 * conversations or progress.
 *
 * Run:  ANTHROPIC_API_KEY=... npm run agent
 * Env:  PORT (8787) · ALLOWED_ORIGINS (comma list) · FIREBASE_PROJECT_ID (turns on sign-in
 *       checks) · SUPPORT_EMAIL (where Byte sends people it can't help) · AGENT_MODEL
 */
import Anthropic from '@anthropic-ai/sdk';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { answer, HttpError, MAX_BODY_BYTES, parseBody, verifyFirebase } from './byte-core.ts';

const PORT = Number(process.env.PORT ?? 8787);
const MODEL = process.env.AGENT_MODEL ?? 'claude-opus-5-5';
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:3000,capacitor://localhost,https://localhost,http://localhost')
  .split(',').map(s => s.trim()).filter(Boolean);
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL;

const RATE = { perMinute: 20 };

// ─────────────────────── Plumbing ───────────────────────

const hits = new Map<string, number[]>();
function rateLimit(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < 60_000);
  if (recent.length >= RATE.perMinute) throw new HttpError(429, 'Too many messages. Wait a minute and try again.');
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.every(t => now - t >= 60_000)) hits.delete(k);
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'That conversation is too long. Start a new chat.');
    chunks.push(chunk as Buffer);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'Invalid JSON.'); }
}

let anthropic: Anthropic | null = null;
/** Created on first use so the server can start (and report a clear error) without credentials. */
function client(): Anthropic {
  try { return (anthropic ??= new Anthropic()); }
  catch { throw new HttpError(503, 'The assistant is not configured yet (no Anthropic credentials on the server).'); }
}

async function chat(req: IncomingMessage) {
  const uid = await verifyFirebase(req.headers.authorization, FIREBASE_PROJECT_ID);
  rateLimit(uid ?? req.socket.remoteAddress ?? 'anonymous');
  const { messages, context } = parseBody(await readJson(req));
  return answer({ client, model: MODEL, supportEmail: SUPPORT_EMAIL, messages, context });
}

function send(res: ServerResponse, status: number, body: unknown, origin?: string) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS' } : {}),
  });
  res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
  const origin = req.headers.origin && ORIGINS.includes(req.headers.origin) ? req.headers.origin : undefined;
  const path = new URL(req.url ?? '/', 'http://x').pathname;
  try {
    if (req.method === 'OPTIONS') return send(res, origin ? 204 : 403, {}, origin);
    if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true, model: MODEL, auth: FIREBASE_PROJECT_ID ? 'firebase' : 'off' }, origin);
    if (req.method === 'POST' && path === '/agent/chat') {
      // Browsers send an Origin; refuse ones that aren't the app.
      if (req.headers.origin && !origin) throw new HttpError(403, 'Origin not allowed.');
      return send(res, 200, await chat(req), origin);
    }
    throw new HttpError(404, 'Not found.');
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message }, origin);
    console.error('[agent] unexpected error', err);
    send(res, 500, { error: 'Something went wrong.' }, origin);
  }
}).listen(PORT, () => {
  console.log(`Byte is listening on http://localhost:${PORT}  (model ${MODEL}, sign-in checks ${FIREBASE_PROJECT_ID ? 'on' : 'OFF — set FIREBASE_PROJECT_ID before going public'})`);
});
