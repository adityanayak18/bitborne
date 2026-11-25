# Bitborne

A gamified coding school: one quest a day, real code, boss fights. Built with Next.js (static export) and Capacitor, so one codebase ships to web, iOS and Android.

**Live:** https://bitborne.openarc.in (also https://bitborne.pages.dev)

## Hosting

| Service | Role |
|---|---|
| GitHub (`adityanayak18/bitborne`, private) | Code. Every push to `main` redeploys the site |
| Cloudflare Pages (project `bitborne`) | Builds with `npm run build` (Node 22) and serves `out/` |
| Vercel DNS (`openarc.in`) | CNAME `bitborne` → `bitborne.pages.dev` |
| Firebase project `bitborne` | Sign-in (Google, email), Firestore `asia-south1` for progress sync, auth emails from `noreply@mail.bitborne.openarc.in` |

## Accounts and cloud sync

Signing in is optional. When a verified user is signed in on the web, their progress is saved to Firestore at `users/{uid}/data/progress` and follows them to any device (`src/game/sync/`).

- **Signing in with guest progress** adds that progress to the account; nothing is lost.
- **Two devices** are merged: finished tasks and achievements are combined, totals take the larger value, and the most recent streak wins (`merge.ts`, tested by `npm test`).
- **Signing out** saves, then resets the device to a fresh guest, so the next person on it starts clean.
- Security rules (`firestore.rules`, published in the Firebase console) let each user read and write only their own folder.
- Not yet on the native apps: sign-in there uses a Capacitor plugin whose session the Firestore web SDK can't see.

**Testing tools** (unlock days early, reset) appear on localhost. On the live site, open `/profile/?testing=1` once to show them on that device, and `?testing=0` to hide them again.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # rules engine + every lesson's solution (Node 22+)
npm run build      # static site in out/
npm run agent      # the AI assistant's server (needs ANTHROPIC_API_KEY)
npm run ios        # or: npm run android   (after `npx cap add ios|android`)
```

Everything except sign-in and push delivery works with no setup and no server: progress is saved on the device, and Byte (the helper) answers on the device too.

## Running it for free

Every piece has a free option:

| Piece | Free option | Limits worth knowing |
|---|---|---|
| Hosting | Cloudflare Pages, Netlify or Firebase Hosting: upload the `out/` folder from `npm run build` | Free subdomain (`yourapp.pages.dev`); a custom domain costs about $10/year |
| Sign-in | Firebase Authentication (Spark plan): email and Google | Free for normal use; phone/SMS sign-in is not |
| Byte | Free mode, built in: runs on the device, no key | Understands set phrases, not open conversation (see below) |
| Python / JS lessons | Run on the player's device (Pyodide from a free CDN) | None |
| Web push | VAPID keys (`npx web-push generate-vapid-keys`) and Firebase Cloud Messaging | Free |
| Android | Build an APK and share it directly, or install the site as an app from Chrome | Google Play listing costs a one-time $25 |
| iPhone | Add the site to the home screen from Safari (it's a PWA) | App Store listing needs Apple's $99/year developer account |
| Future sync API + reminder cron | Firebase Firestore (Spark) or Supabase free tier; Cloudflare Workers cron | Free tiers are generous for an early product |

The only things that cost money are optional: the AI version of Byte, a custom domain, and the app-store listings.

## What's in the app

| Screen | Route | What it does |
|---|---|---|
| Track picker | `/start/` | Choose a language and level. Switch any time; progress on each track is kept. |
| Village | `/` | The whole curriculum as a 3D island: a town per language, a district per level, a house per day, a tower for the boss. Game HUD on top (player card, streak, XP, minimap) and today's quest as a parchment scroll. Tap a house for its tasks, a town sign to switch level. (`/map/` redirects here.) |
| Compiler | `/compiler/` | The Workshop: free practice in Python, JavaScript, TypeScript, HTML/CSS, SQL and Lua, all running inside the app. C, C++, Java coming with the compile server. |
| Lesson | `/play/today/` | Teach card → task → reward. Block coding, quizzes, bug hunts, written code, boss fights. |
| Progress | `/stats/` | Streak, XP, time coding, XP per day, activity calendar, language spider chart, achievements. |
| Profile | `/profile/` | Sign-in, reminder settings, testing tools. |
| Byte | everywhere | AI helper: support, tutoring hints, and it can change settings for the player. |
| Content check | `/dev/check/` | QA page: runs every lesson's solution in the real in-browser runners. Not linked from the app. |

## Curriculum

10 tracks, about 120 tasks. Each track's last day is a timed boss fight.

| Language | Levels available | How tasks are checked |
|---|---|---|
| Python | Beginner (7 days), Intermediate, Advanced, Master (4 days each) | Runs on the device (Pyodide in a Web Worker) |
| JavaScript | Beginner (7 days) | Runs on the device (Web Worker) |
| HTML, CSS | Beginner (4 days each) | Live preview, checked inside a sandboxed frame |
| C, C++, Java | Beginner (4 days each) | Quizzes, block coding and spot-the-bug (no compiler needed) |

Level and language combinations without a track show as "Coming soon" in the picker. To add one, write a file like `src/game/content/pythonBeginner.ts` and list it in `src/game/content/catalog.ts`. `npm test` then checks that every solution passes its tests and that no starter already does.

Writing real C, C++ or Java in the app needs a code-runner service (Judge0 or Piston). That is not built; see "Not built yet".

## Environment

All optional. Copy `.env.example` to `.env.local`.

```
NEXT_PUBLIC_API_URL=http://localhost:8787     # the assistant server (and, later, the API)
NEXT_PUBLIC_FIREBASE_API_KEY=...              # turns on sign-in (Google + email with verification)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...              # web push: npx web-push generate-vapid-keys
```

Native builds also need `google-services.json` (Android) and `GoogleService-Info.plist` plus an APNs key uploaded to Firebase (iOS).

## Byte, the assistant

Byte has two modes.

- **Free mode (default).** With no `NEXT_PUBLIC_API_URL`, Byte runs on the device (`src/assistant/local.ts`). It recognises requests like "switch to JavaScript", "remind me at 7 pm", "quiet hours 10 pm to 7 am", "show my progress", "I'm stuck", and questions about streaks, XP, freezes, boss fights and unlocking. It uses the same validated tools as the AI mode. It does not hold a real conversation or answer general coding questions. Set `NEXT_PUBLIC_SUPPORT_EMAIL` to give people a contact for account and payment questions.
- **AI mode (paid).** Set `NEXT_PUBLIC_API_URL` and run the server below. Byte then uses Claude and can talk freely, tutor, and answer any coding question.

The AI model runs behind `server/agent.ts`, a small Node service that holds the API key (a key can never ship inside an app).

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run agent    # listens on :8787
```

Then set `NEXT_PUBLIC_API_URL=http://localhost:8787` and restart `npm run dev`.

Server settings (environment variables):

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Required. |
| `ALLOWED_ORIGINS` | Comma-separated origins allowed to call the server. Defaults to localhost and the Capacitor origins. **Set this to your real site before going live.** |
| `FIREBASE_PROJECT_ID` | Turns on sign-in checks: only signed-in, verified users can chat. **Leave unset only for local development**, or anyone who finds the URL can spend your API credit. |
| `SUPPORT_EMAIL` | Where Byte sends people for things it can't do (account deletion, payments). |
| `AGENT_MODEL` | Defaults to `claude-opus-5-5`. |
| `PORT` | Defaults to 8787. |

What Byte can do: answer questions about how Bitborne works, give hints on the current task without handing over the answer, switch or start tracks, change reminder settings, and open screens. It cannot reset progress, delete accounts or handle payments. It is switched off during a boss fight. Conversations are kept in memory only and are not stored on the server.

## Where things live

```
src/
  app/                    routes (static export)
  components/
    lesson/               lesson player, step views, code editor
    assistant/            Byte's chat UI
    three/                TrophyScene, Backdrop3D (scroll-driven)
    achievements/         the achievement pop
  game/
    engine.ts             pure rules: dates, XP, streaks, unlocks, notifications
    progressStore.ts      saved progress (Zustand)
    content/              lesson model, grading, the tracks, catalog
    run/                  code runners (Pyodide, JS worker, sandboxed frame)
  assistant/agent.ts      Byte's tools and conversation loop (client side)
  notifications/          push providers, local alarms, the in-app nudge loop
  lib/auth.ts             Firebase sign-in (web SDK + Capacitor plugin)
server/agent.ts           Byte's server
db/schema.sql             Postgres schema for the future API
docs/ARCHITECTURE.md      stack decisions and data flow
```

## Testing tips

- **Unlock days early** (Profile → Testing tools) lets you play straight through a track instead of one day per calendar day.
- **Reset all progress** is in the same place.
- `/dev/check/` verifies every runnable lesson in the browser you are testing with.

## Not built yet

These are the pieces between this working model and a public launch:

1. **The API** described in `docs/ARCHITECTURE.md` (attempts, progress sync, push tokens, the notification cron worker). Until it exists, progress stays on one device and reminders only appear while the app is open (plus the offline daily alarm on native).
2. **A code-runner service** for writing real C, C++ and Java.
3. **More content**: the remaining language × level tracks, and longer tracks.
4. **Native projects**: `npx cap add ios` / `android` has not been run, and nothing has been tested on a device.
5. **Payments, analytics, legal pages** (privacy policy, terms): needed before charging money or listing in app stores, especially with children as users.

## Schools, AI Byte and page tests

- **School classes** (`/teacher/`, Profile → School class): setup in [docs/SCHOOLS.md](docs/SCHOOLS.md).
  You need two Firebase console steps: turn on Anonymous sign-in, then publish `firestore.rules`.
- **AI Byte on Cloudflare Workers** (free plan, you pay only for Anthropic usage): [docs/BYTE_AI.md](docs/BYTE_AI.md).
  If the AI server is unreachable, Byte answers with its offline answers instead.
- **Page smoke tests**: run `npm run build`, then `npm run test:pages`. They open every page at phone
  and desktop size with Playwright, and fail on crashes, sideways scrolling, overlapping map
  buttons and plural mistakes. GitHub runs them on every push (`.github/workflows/check.yml`).
