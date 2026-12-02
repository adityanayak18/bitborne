/**
 * Byte's AI server as a Cloudflare Worker: the free-tier way to host it.
 *
 *   POST /agent/chat   { messages, context }  →  { content, stop_reason }    Claude (paid, optional)
 *   POST /byte/free    { messages, context, notes? }  →  { reply }          Workers AI (free)
 *   GET  /health
 *
 * Same contract as server/agent.ts (the Node version); both use server/byte-core.ts.
 * Set up and deploy: see docs/BYTE_AI.md. In short:
 *   npx wrangler secret put ANTHROPIC_API_KEY --config server/wrangler.toml
 *   npm run byte:deploy
 *
 * Kids' safety and cost: with FIREBASE_PROJECT_ID set, only signed-in players can chat, and
 * each player is limited to a few messages a minute (the BYTE_LIMIT rate limiter). Also set a
 * monthly spend limit in the Anthropic Console. When Byte is busy or out of budget, the app
 * quietly falls back to its offline answers.
 */
import Anthropic from '@anthropic-ai/sdk';
import { answer, HttpError, MAX_BODY_BYTES, parseBody, verifyFirebase } from './byte-core.ts';
import { FREE_DEFAULT_MODEL, FreeError, freeAnswer, type AiBinding } from './byte-free.ts';

/** Cloudflare's rate-limiting binding (declared in wrangler.toml). */
interface RateLimiter { limit(opts: { key: string }): Promise<{ success: boolean }> }

interface Env {
  ANTHROPIC_API_KEY?: string;
  FIREBASE_PROJECT_ID?: string;
  ALLOWED_ORIGINS?: string;
  SUPPORT_EMAIL?: string;
  AGENT_MODEL?: string;
  BYTE_LIMIT?: RateLimiter;
  /** Workers AI ([ai] binding in wrangler.toml): Byte's free brain. */
  AI?: AiBinding;
  FREE_MODEL?: string;
}

const DEFAULT_ORIGINS = 'https://bitborne.openarc.in,http://localhost:3000,capacitor://localhost,https://localhost,http://localhost';

const cors = (origin?: string): Record<string, string> => origin
  ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' }
  : {};

function json(status: number, body: unknown, origin?: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(origin) },
  });
}

async function chat(req: Request, env: Env) {
  // Never run open to the whole internet by mistake: that would spend your Anthropic credit.
  if (!env.FIREBASE_PROJECT_ID) throw new HttpError(503, 'Byte’s server needs FIREBASE_PROJECT_ID set before it can answer.');
  const uid = await verifyFirebase(req.headers.get('Authorization'), env.FIREBASE_PROJECT_ID);
  const key = uid ?? req.headers.get('CF-Connecting-IP') ?? 'anonymous';
  if (env.BYTE_LIMIT && !(await env.BYTE_LIMIT.limit({ key })).success) throw new HttpError(429, 'Too many messages. Wait a minute and try again.');

  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'That conversation is too long. Start a new chat.');
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new HttpError(400, 'Invalid JSON.'); }
  const { messages, context } = parseBody(body);

  if (!env.ANTHROPIC_API_KEY) throw new HttpError(503, 'The assistant isn’t set up on the server yet.');
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return answer({ client: () => client, model: env.AGENT_MODEL || 'claude-opus-5-5', supportEmail: env.SUPPORT_EMAIL, messages, context });
}

/**
 * The free brain. No sign-in needed (guests are most players), so it is protected by the
 * origin check, the per-address rate limit, and Cloudflare's daily free allowance, which on
 * the free plan stops instead of billing.
 */
async function free(req: Request, env: Env) {
  const key = req.headers.get('CF-Connecting-IP') ?? 'anonymous';
  if (env.BYTE_LIMIT && !(await env.BYTE_LIMIT.limit({ key: `free:${key}` })).success) throw new HttpError(429, 'Too many messages. Wait a minute and try again.');
  const text = await req.text();
  if (text.length > 30_000) throw new HttpError(413, 'That message is too long.');
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new HttpError(400, 'Invalid JSON.'); }
  try {
    return await freeAnswer(env.AI, env.FREE_MODEL || FREE_DEFAULT_MODEL, body);
  } catch (err) {
    if (err instanceof FreeError) throw new HttpError(err.status, err.message);
    throw err;
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map(s => s.trim()).filter(Boolean);
    const reqOrigin = req.headers.get('Origin');
    const origin = reqOrigin && allowed.includes(reqOrigin) ? reqOrigin : undefined;
    const path = new URL(req.url).pathname;
    try {
      // Preflight: a 204 may not have a body, so it is built without json().
      if (req.method === 'OPTIONS') return origin ? new Response(null, { status: 204, headers: cors(origin) }) : json(403, {}, undefined);
      if (req.method === 'GET' && path === '/health') return json(200, { ok: true, model: env.AGENT_MODEL || 'claude-opus-5-5', auth: env.FIREBASE_PROJECT_ID ? 'firebase' : 'off', key: !!env.ANTHROPIC_API_KEY, freeAi: !!env.AI, freeModel: env.FREE_MODEL || FREE_DEFAULT_MODEL }, origin);
      if (req.method === 'POST' && path === '/agent/chat') {
        if (reqOrigin && !origin) throw new HttpError(403, 'Origin not allowed.');
        return json(200, await chat(req, env), origin);
      }
      if (req.method === 'POST' && path === '/byte/free') {
        // Browsers always send Origin: only the app's own pages may use the free brain.
        if (!origin) throw new HttpError(403, 'Origin not allowed.');
        return json(200, await free(req, env), origin);
      }
      throw new HttpError(404, 'Not found.');
    } catch (err) {
      if (err instanceof HttpError) return json(err.status, { error: err.message }, origin);
      console.error('[byte] unexpected error', err);
      return json(500, { error: 'Something went wrong.' }, origin);
    }
  },
};
