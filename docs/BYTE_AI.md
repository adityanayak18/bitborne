# Byte with AI: set up the Cloudflare Worker

By default Byte answers on the device, for free. It chats, mentors, quizzes, plans, and
explains coding ideas from its notes and from every lesson in the course.

There are two ways to add an AI model. Both run on the same Cloudflare Worker
(`server/worker.ts`, configured in `server/wrangler.toml`).

| | Part 1: free brain (start here) | Part 2: Claude (paid, optional) |
|---|---|---|
| Model | An open model on Cloudflare Workers AI (Llama 3.1 8B, with a smaller backup) | Claude |
| Cost | Free: Cloudflare's 10,000 free “neurons” a day, about 670 answers | You pay Anthropic per message |
| When it's used | Only when on-device Byte can't answer well | Every message |
| Who can use it | Everyone, guests too | Signed-in players only |

## Part 1: the free brain

On-device Byte still handles everything it does reliably: switching tracks, reminders,
plans, quizzes and goals, plus the coding ideas it has notes for. When it doesn't
understand a message, or its course search isn't a clear match, it sends the message to
the free model. It sends the last few messages, your progress, the current task (never its
solution) and the best matching course passages. If the model is unreachable or has used up
today's allowance, Byte quietly answers on the device instead.

**Why it can't cost you money:** on Cloudflare's **Workers Free** plan, usage beyond the free
10,000 neurons a day is not billed. Requests just fail until 00:00 UTC, and Byte falls back
to on-device answers. Keep the account on the Free plan, or this guarantee goes away.

1. **Log in to Cloudflare from the terminal.** Run this once, and a browser will open:
   ```powershell
   npx wrangler login
   ```
2. **Check `ALLOWED_ORIGINS` in `server/wrangler.toml`.** It must contain your site's address
   (`https://bitborne.openarc.in` is already there). Nothing else needs filling in for the
   free brain: Workers AI uses your Cloudflare account, with no key.
3. **Deploy:**
   ```powershell
   npm run byte:deploy
   ```
   Wrangler prints the Worker's address, something like `https://bitborne-byte.<you>.workers.dev`.
4. **Check it.** Open `<that address>/health` in a browser. It should show `"freeAi": true`.
5. **Point the site at it.** In the Cloudflare dashboard, go to Workers & Pages → your Pages
   project → Settings → Environment variables. Add `NEXT_PUBLIC_BYTE_AI_URL` with the
   Worker's address (no slash at the end), then redeploy the site.
6. **Try it.** Open Byte and ask something unusual, like “why does my code print None?”.

To try a different model, change `FREE_MODEL` in `server/wrangler.toml` (models are tried
in order, separated by commas) and deploy again. Pick models **without a "thinking" step**:
`@cf/zai-org/glm-4.7-flash` was tried first and spent its whole answer thinking, taking over a
minute and returning nothing. The list of models and their costs is on Cloudflare's Workers AI
pricing page.

## Part 2: Claude (paid, optional)

It runs on the same Worker. You pay Anthropic only for the messages.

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
