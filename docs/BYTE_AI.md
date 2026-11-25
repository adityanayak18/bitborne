# Byte with AI: set up the Cloudflare Worker

By default Byte answers on the device, for free. It knows about 40 coding topics plus how
Bitborne works. The AI version can hold a real conversation and help with any question.
It runs as a Cloudflare Worker on the free plan. You pay Anthropic only for the messages.

The Worker is `server/worker.ts` and its config is `server/wrangler.toml`. It shares all of
its logic with the Node server, through `server/byte-core.ts`.

## Steps

1. **Get an Anthropic API key.** Go to console.anthropic.com → API keys.
   While you're there, go to **Billing → Limits** and set a **monthly spend limit**.
2. **Log in to Cloudflare from the terminal.** Run this once, and a browser will open:
   ```powershell
   npx wrangler login
   ```
3. **Fill in `server/wrangler.toml`:**
   - `FIREBASE_PROJECT_ID`: your Firebase project id. This is required, because the Worker
     refuses to answer without it, so strangers can't spend your credit.
   - `SUPPORT_EMAIL`: optional.
4. **Store the key as a secret.** Never put it in a file or in the app:
   ```powershell
   npx wrangler secret put ANTHROPIC_API_KEY --config server/wrangler.toml
   ```
5. **Deploy:**
   ```powershell
   npm run byte:deploy
   ```
   Wrangler prints the Worker's address, something like `https://bitborne-byte.<you>.workers.dev`.
   Open `<that address>/health` in a browser. It should say `"key": true`.
6. **Point the site at it.** Cloudflare dashboard → Workers & Pages → your Pages project →
   Settings → Environment variables. Add `NEXT_PUBLIC_API_URL` with the Worker's address
   (no slash at the end), then redeploy the site.

## How it protects you

- **Only signed-in players can chat**, including class accounts. Guests keep the free offline Byte.
- **Each player gets at most 6 messages a minute** (the `BYTE_LIMIT` rate limiter in `wrangler.toml`).
- **Only listed origins can call it.** The site's address goes in `ALLOWED_ORIGINS`.
- **Byte never stops working.** If the Worker is down, busy, or past your spend limit, the app
  answers on the device instead of showing an error.
