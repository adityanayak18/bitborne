# Bitborne — Architecture & Stack Blueprint

## 1. The core decision: web-first + Capacitor (not React Native)

The product rests on three things: a code editor, rich DOM/CSS animation, and WebGL 3D. All three are web-native. React Native would mean a second editor, a second animation system and a fragile GL bridge (expo-gl). **Capacitor** wraps the same web build in a native iOS/Android shell, so the app ships one codebase. Native plugins cover what a WebView can't do: push, local alarms, haptics, secure storage and native Google sign-in.

| Layer | Choice | Why |
|---|---|---|
| App shell | **Next.js (App Router) with `output: "export"`** | Static export is what Capacitor needs. You keep routing, code-splitting and image tooling. |
| Native wrapper | **Capacitor 7** | Same bundle runs on web, iOS and Android. |
| Styling | **Tailwind CSS v4** + a design-token layer | Custom tokens, no component kit. This is what keeps it out of "template" territory. |
| Motion | **Motion** (`motion/react`, formerly Framer Motion) for UI and scroll-linked effects (`useScroll`) | One animation library covers springs, layout and the scroll-driven map. |
| 3D | **React Three Fiber + drei** | Declarative Three.js. Lazy-loaded per route, so 3D never blocks first paint. |
| Client state | **Zustand** (+ `persist`) | Small and fast. Works outside React, so the notification loop and server cron can share the same logic. |
| Server state | **TanStack Query** | Caching, retries and optimistic updates for the API. |
| Editor | **CodeMirror 6** (Monaco is poor on touch) + a bespoke tile-based block coder for the Beginner track | Tiles are real code fragments, so beginners move from arranging blocks to typing the same syntax. |
| Code execution | Python → **Pyodide** in a Web Worker; JS → Web Worker; HTML/CSS → sandboxed `iframe`; C/C++/Java → **self-hosted Judge0 or Piston** (not built: those tracks use no-compile task types for now) | Never execute user code on your API server. |
| Auth | **Firebase Auth** (Google + email/password + `sendEmailVerification`) | On native, use `@capacitor-firebase/authentication`, because Google blocks OAuth inside embedded WebViews. |
| API | Next.js route handlers or Hono, deployed **separately** (Vercel / Cloud Run) | A static export has no server, so the API is its own deployable. |
| Database | **PostgreSQL** (Neon / Supabase) via **Drizzle ORM** | See §2 for why SQL beats Firestore here. |
| Push | **FCM** as the single sender (Android, iOS via APNs key, and web) behind a `PushProvider` interface | One server integration. The client swaps providers by platform. |
| Scheduling | Cloud Scheduler / Vercel Cron every 15 min → notification worker | Reminders must fire when the app is closed, so the server owns them. |

### Gotchas worth planning for now
- **iOS web push only works for an installed PWA** (iOS 16.4+). In the Capacitor app you use native push instead, which `src/notifications/index.ts` already handles.
- **Daily alarms on native** should use `@capacitor/local-notifications`. They fire offline and with the app killed. Server push is for dynamic messages like "streak at risk".
- **Timezones:** streaks and "today" must be computed in the user's timezone, which is stored on the profile. `src/game/engine.ts` does all date math with `Intl` and a `timeZone` argument for this reason.
- **3D on low-end Android:** cap `dpr` at 2, lazy-load scenes, and use `frameloop="demand"` for static hubs.
- **Storage on iOS:** WebView `localStorage` can be evicted. Point Zustand `persist` at `@capacitor/preferences` on native. The server stays the source of truth.

## 2. Database schema (PostgreSQL)

SQL is chosen over Firestore because:
- the curriculum is relational (roadmap → day → task);
- the dashboard needs aggregates (weekly XP, time spent, proficiency);
- unique constraints make streak updates and notification de-duplication race-safe.

The full DDL is in [`db/schema.sql`](../db/schema.sql). Summary:

```
users ─┬─ user_stats (1:1)          xp, level, streak_current/best/last_day, freezes
       ├─ enrollments ── day_completions
       ├─ task_attempts ─── tasks ── roadmap_days ── roadmaps
       ├─ daily_activity             (user, day) → minutes, tasks, xp   → streak calendar, heatmap
       ├─ language_proficiency       (user, language) → 0–100           → spider chart
       ├─ user_achievements ── achievements
       ├─ push_tokens                platform, provider, token, last_seen, revoked
       ├─ notification_prefs         reminder time, quiet hours, lead time
       └─ notification_log           UNIQUE(user_id, dedupe_key)        → never double-send
```

## 3. How progress flows

1. A player completes a task. `progressStore.completeTask()` updates XP, streak and achievements **optimistically**, and the UI reacts at once (pop animation, haptics).
2. The client sends `POST /attempts` with code and timings. The server re-validates the solution, re-runs the **same pure functions** from `engine.ts`, and writes `task_attempts`, `user_stats` and `daily_activity` in one transaction.
3. The server response reconciles the store. If the server disagrees (for example, a cheated timer), the server wins.

## 4. Notification pipeline

```
Cloud Scheduler (*/15 min)
   └─▶ worker: SELECT users whose local time is in a send window
         └─▶ evaluateNotifications(snapshot, now)        ← same function the client uses
               └─▶ INSERT notification_log ON CONFLICT DO NOTHING (dedupe)
                     └─▶ send via FCM to each active push_token
                           └─▶ prune tokens that come back as 'unregistered'
```

The rules live in `engine.ts → evaluateNotifications`. They are, in priority order:
- **streak at risk** — in the evening, the streak is alive and nothing is done today;
- **unfinished daily tasks** — the player started today but didn't clear the day;
- **study reminder** — past their chosen time with no activity yet;
- **boss teaser** — tomorrow's day is a boss fight.

Quiet hours, a daily cap (default 2), and "streak at risk OR study reminder, never both in one day" are enforced in that same function. Because the client and server share it, they always agree on what gets sent.

**Client ↔ server dedupe.** While the app is open, `useNotificationLoop` shows the nudge as an in-app banner (never an OS notification — the user is already looking at the app). When signed in, it syncs dedupe keys with `notification_log` both ways, so neither side repeats what the other sent:
- `GET  /notifications/sent?since=YYYY-MM-DD` → `{ keys: string[] }` — merged into the local keys before deciding;
- `POST /notifications/sent` `{ keys }` — the keys the client just showed (insert `ON CONFLICT DO NOTHING`).

**Snapshot fields.** `tasksDoneToday` is tasks completed during the user's local calendar day (`daily_activity.tasks_completed`); `tasksRemainingToday` is tasks still open on the roadmap day they're on.

**Taps.** Deep links are `ROUTES` in `engine.ts`. Native taps (FCM and local notifications) are handled by `initNotificationTaps()`, registered once at startup so cold starts from a tap work; on the web, `sw.js` handles them. Only same-origin paths are followed.

**Token rotation (web).** `sw.js` re-subscribes on `pushsubscriptionchange` and calls `POST /push/rotate { old, next }`. A service worker has no ID token, so the API authenticates this by matching `old.endpoint` to an active `push_tokens` row.

## 5. Lessons and code running

Lesson content is plain data (`src/game/content`). Every task has one of six content types:

| Type | What the learner does | Graded by |
|---|---|---|
| `quiz` | picks an answer | the device, instantly |
| `blocks` | arranges code tiles | the device, instantly |
| `spot` | taps the buggy line | the device, instantly |
| `gauntlet` | a run of the three above (boss fights on no-compiler tracks) | the device, instantly |
| `code` | writes Python or JavaScript | running it and comparing what it prints |
| `web` | writes HTML or CSS with a live preview | DOM checks inside a sandboxed frame |

Runners (`src/game/run`) never execute learner code on the main thread. Python and JavaScript run in Web Workers; a run that exceeds 8 seconds is killed by terminating the worker. HTML/CSS render in an `<iframe sandbox>` with an opaque origin. The grading rules and language harnesses are shared with `npm test`, which runs every reference solution.

When the API exists it must re-run submissions server-side before awarding XP: the client is the optimistic copy, not the authority.

## 6. Byte, the AI assistant

```
app (src/assistant/agent.ts)                    server/agent.ts                 Claude
  user message + progress snapshot  ──POST──▶  adds system prompt + tools ──▶  answers or asks for a tool
  runs the tool against the local store  ◀────  returns content blocks   ◀──
  sends tool results  ─────────────────POST──▶  ...loop until a text answer
```

- The API key lives only on the server. The server is stateless: it stores no conversations and no progress.
- Tools execute on the device because that is where the player's data is. Each tool input is validated before use.
- The system prompt and tool list are fixed server-side; the client cannot change them. The snapshot is passed as data and the prompt says to treat it as data.
- Guard rails: origin allow-list, per-user rate limit, body size and turn limits, optional Firebase ID-token check (`FIREBASE_PROJECT_ID`).

## 7. Repo layout

See the README.

## 8. Next steps

See "Not built yet" in the README.
