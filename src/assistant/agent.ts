/**
 * Byte, the in-app assistant: client side.
 *
 * The model runs behind the assistant server (server/agent.ts), which holds the API key.
 * This file owns everything that happens on the device:
 *   • the conversation (kept in memory only, never persisted),
 *   • the progress snapshot sent with each request, so Byte can acknowledge the player,
 *   • the TOOLS: when Byte asks to switch track, change reminders, open a screen or read
 *     the current lesson, the action runs here, against the player's own store.
 *
 * Tool inputs come from a language model, so every one is validated before it is used.
 */
import type Anthropic from '@anthropic-ai/sdk';
import { create } from 'zustand';
import { findRoadmap, languageInfo, LEVELS, ROADMAPS } from '@/game/content/catalog';
import { lessonsNow, loadLessons } from '@/game/content/load';
import { effectiveStreak, levelProgress, localDayKey, ROUTES, type Language, type TrackLevel } from '@/game/engine';
import { ACHIEVEMENTS, trackView, useProgress } from '@/game/progressStore';
import { getIdToken, useAuth } from '@/lib/auth';
import { API, scheduleDailyAlarm } from '@/notifications';

type ApiMessage = Anthropic.Beta.BetaMessageParam;
type ApiBlock = Anthropic.Beta.BetaContentBlock;
type ToolResult = Anthropic.Beta.BetaToolResultBlockParam;

export interface ChatItem { id: number; role: 'user' | 'byte' | 'action' | 'error'; text: string; chips?: string[] }

/** True when the AI server is set up. Without it Byte runs in free on-device mode (local.ts). */
export const assistantConfigured = !!API;
const MAX_TOOL_ROUNDS = 6;
const KEEP_MESSAGES = 30;

// ─────────────────────── Snapshot ───────────────────────

/** What Byte knows about the player on each request. Small, and free of anything secret. */
export function buildSnapshot(now = new Date()) {
  const s = useProgress.getState();
  const user = useAuth.getState().user;
  const today = localDayKey(now, s.timeZone);
  const view = trackView(s, now);
  const lp = levelProgress(s.xp);
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return {
    name: user?.displayName?.split(' ')[0] ?? null,
    signedIn: !!user,
    localTime: now.toLocaleString('en-GB', { timeZone: s.timeZone, weekday: 'long', hour: '2-digit', minute: '2-digit' }),
    level: lp.level, xp: s.xp, xpToNextLevel: lp.needed - lp.into,
    streak: { days: effectiveStreak(s.streak, today), best: s.streak.best, freezes: s.streak.freezes, lastActiveDay: s.streak.lastDay, activeToday: s.streak.lastDay === today },
    today: s.daily[today] ?? { tasks: 0, minutes: 0, xp: 0 },
    totals: s.counters,
    achievements: ACHIEVEMENTS.filter(a => s.ownedAchievements.includes(a.id)).map(a => a.title),
    track: view ? {
      title: view.roadmap.title, language: languageInfo(view.roadmap.language).name, level: view.roadmap.level,
      daysCleared: view.doneDays.size, daysTotal: view.roadmap.days.length, finished: view.finished,
      currentDay: view.day ? { number: view.day.dayIndex, title: view.day.title, isBoss: view.day.isBoss, tasksDone: view.done, tasksTotal: view.total } : null,
      nextDayOpensTomorrow: view.waitingForTomorrow,
    } : null,
    bossFightRunning: !!s.activeTask?.deadline,
    reminders: {
      enabled: s.notifPrefs.enabled, studyTime: fmt(s.notifPrefs.reminderMinute),
      quietHours: `${fmt(s.notifPrefs.quietStartMinute)}-${fmt(s.notifPrefs.quietEndMinute)}`, bossTeasers: s.notifPrefs.bossTeasers,
    },
  };
}

// ─────────────────────── Tools ───────────────────────

const SCREENS: Record<string, string> = { today: ROUTES.home, lesson: ROUTES.today, map: ROUTES.map, progress: '/stats/', profile: '/profile/', tracks: '/start/' };
const parseTime = (v: unknown): number | null | 'bad' => {
  if (v == null) return null;
  const m = typeof v === 'string' ? /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(v.trim()) : null;
  return m ? Number(m[1]) * 60 + Number(m[2]) : 'bad';
};

interface ToolOutcome { result: unknown; isError?: boolean; action?: string }

/** Runs one tool call against the player's app. Never throws: problems go back to Byte as an error result. */
export function runTool(name: string, input: unknown, navigate: (path: string) => void): ToolOutcome {
  const args = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const store = useProgress.getState();

  switch (name) {
    case 'get_current_lesson': {
      const view = trackView(store);
      const task = view?.nextTask;
      if (!view || !task) return { result: { lesson: null, reason: view?.finished ? 'track finished' : view ? 'nothing open until tomorrow' : 'no track chosen yet' } };
      const full = lessonsNow()?.findLessonTask(task.id)?.task;
      if (!full) return { result: { lesson: task.title, reason: 'the lesson text is still loading, try again in a moment' }, isError: true };
      const c = full.content;
      return { result: {
        track: view.roadmap.title, language: languageInfo(view.roadmap.language).name, day: view.day?.dayIndex, title: task.title, type: task.kind,
        teachingNote: full.teach ?? null, task: c.prompt,
        code: c.type === 'quiz' || c.type === 'spot' ? c.code ?? null : c.type === 'code' ? c.starter : null,
        options: c.type === 'quiz' ? c.options : undefined,
        bossFightRunning: !!store.activeTask?.deadline,
      } };
    }

    case 'list_tracks':
      return { result: ROADMAPS.map(r => {
        const enr = store.enrollments[r.id];
        return { language: r.language, languageName: languageInfo(r.language).name, level: r.level, title: r.title, days: r.days.length, summary: r.summary,
          status: !enr ? 'not started' : enr.completedDayIds.length === r.days.length ? 'finished' : `in progress, ${enr.completedDayIds.length} of ${r.days.length} days`, active: store.activeRoadmapId === r.id };
      }) };

    case 'switch_track': {
      const roadmap = findRoadmap(args.language as Language, args.level as TrackLevel);
      if (!roadmap) return { isError: true, result: 'That language and level is not available yet. Call list_tracks to see what exists.' };
      store.enroll(roadmap.id);
      const level = LEVELS.find(l => l.id === roadmap.level)?.name;
      return { result: { ok: true, nowActive: roadmap.title }, action: `Switched to ${languageInfo(roadmap.language).name} · ${level}` };
    }

    case 'update_reminders': {
      const study = parseTime(args.study_time), qs = parseTime(args.quiet_start), qe = parseTime(args.quiet_end);
      if (study === 'bad' || qs === 'bad' || qe === 'bad') return { isError: true, result: 'Times must be 24-hour "HH:MM", for example "18:30".' };
      const patch = {
        ...(typeof args.enabled === 'boolean' ? { enabled: args.enabled } : {}),
        ...(study !== null ? { reminderMinute: study } : {}),
        ...(qs !== null ? { quietStartMinute: qs } : {}),
        ...(qe !== null ? { quietEndMinute: qe } : {}),
        ...(typeof args.boss_teasers === 'boolean' ? { bossTeasers: args.boss_teasers } : {}),
      };
      if (!Object.keys(patch).length) return { isError: true, result: 'Nothing to change: every field was null.' };
      store.setNotifPrefs(patch);
      if (study !== null) scheduleDailyAlarm(study).catch(() => { /* web: the server sends reminders */ });
      return { result: { ok: true, reminders: buildSnapshot().reminders }, action: 'Updated your reminder settings' };
    }

    case 'open_screen': {
      const path = SCREENS[String(args.screen)];
      if (!path) return { isError: true, result: 'Unknown screen.' };
      navigate(path);
      return { result: { ok: true }, action: `Opened ${String(args.screen)}` };
    }

    default:
      return { isError: true, result: `Unknown tool "${name}".` };
  }
}

// ─────────────────────── Conversation ───────────────────────

interface AssistantState {
  open: boolean; busy: boolean; items: ChatItem[];
  setOpen: (open: boolean) => void;
  send: (text: string, navigate: (path: string) => void) => Promise<void>;
  clear: () => void;
}

let history: ApiMessage[] = [];
let nextId = 1;

/** Drop old turns from the front, but only at a plain user message so tool calls stay paired with their results. */
function trimmed(msgs: ApiMessage[]): ApiMessage[] {
  if (msgs.length <= KEEP_MESSAGES) return msgs;
  for (let i = msgs.length - KEEP_MESSAGES; i < msgs.length; i++) {
    if (msgs[i].role === 'user' && typeof msgs[i].content === 'string') return msgs.slice(i);
  }
  return msgs;
}

async function callServer(messages: ApiMessage[]): Promise<{ content: ApiBlock[]; stop_reason: string | null }> {
  const token = await getIdToken();
  let res: Response;
  try {
    res = await fetch(`${API}/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ messages, context: buildSnapshot() }),
    });
  } catch {
    throw new Error('Byte can’t be reached. Check your connection and try again.');
  }
  const body = await res.json().catch(() => null) as { content?: ApiBlock[]; stop_reason?: string | null; error?: string } | null;
  if (!res.ok || !body?.content) throw new Error(body?.error ?? 'Byte hit a problem. Try again in a moment.');
  return { content: body.content, stop_reason: body.stop_reason ?? null };
}

// ─────────────────────── Free AI brain ───────────────────────

/** The Worker that hosts Byte's free brain (Cloudflare Workers AI). Empty: on-device answers only. */
const FREE_URL = (process.env.NEXT_PUBLIC_BYTE_AI_URL ?? '').replace(/\/$/, '');
export const freeBrainConfigured = !!FREE_URL;
/** After the free brain fails (offline, or out of today's allowance), wait before trying again. */
let freeBrainRestUntil = 0;

/**
 * Asks the free model, sending the last few turns as plain text, the progress snapshot, the
 * current task (never its solution) and course notes. Returns null on any problem, so the
 * caller shows the on-device answer instead: the chat never breaks because of the AI.
 */
async function askFreeBrain(items: ChatItem[], notes: string): Promise<string | null> {
  if (Date.now() < freeBrainRestUntil) return null;
  // Players are often children: their name never leaves the device. It is left out of the
  // context, and swapped for "friend" wherever it appears in the chat.
  const { memory } = await import('./memory');
  const names = [memory().name, useAuth.getState().user?.displayName?.split(' ')[0]]
    .filter((n): n is string => !!n && n.trim().length > 1)
    .map(n => n.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const hideNames = (t: string) => names.length ? t.replace(new RegExp(`(?<![\\p{L}\\d_])(${names.join('|')})(?![\\p{L}\\d_])`, 'giu'), 'friend') : t;
  const turns = items.filter(i => i.role === 'user' || i.role === 'byte').slice(-9)
    .map(i => ({ role: i.role === 'user' ? 'user' : 'assistant', content: hideNames(i.text).slice(0, 1500) }));
  const { name: _name, ...snapshot } = buildSnapshot();
  const lesson = runTool('get_current_lesson', {}, () => {}).result;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const res = await fetch(`${FREE_URL}/byte/free`, {
      method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: turns, context: { ...snapshot, currentTask: lesson }, notes: notes && `(Background from the course to explain with. This is NOT the player's code: unless they pasted code in the chat, you haven't seen their code. Answer their exact question, with a tiny code example of your own.)\n\n${hideNames(notes)}` }),
    });
    const body = await res.json().catch(() => null) as { reply?: string } | null;
    if (!res.ok || !body?.reply) throw new Error(String(res.status));
    return body.reply;
  } catch {
    freeBrainRestUntil = Date.now() + 5 * 60_000;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const useAssistant = create<AssistantState>((set, get) => {
  const add = (role: ChatItem['role'], text: string, chips?: string[]) => set(s => ({ items: [...s.items, { id: nextId++, role, text, chips }] }));
  /** Shows a free-mode reply: actions first, then what Byte said, with quick-reply buttons on the last bubble. */
  const show = (out: { said: string[]; actions: string[]; chips?: string[] }) => {
    out.actions.forEach(a => add('action', a));
    out.said.forEach((t, i) => add('byte', t, i === out.said.length - 1 ? out.chips : undefined));
  };

  return {
    open: false, busy: false, items: [],
    setOpen: open => { if (open) loadLessons().catch(() => {}); set({ open }); },
    clear: () => { history = []; set({ items: [] }); import('./memory').then(m => m.resetSession()).catch(() => {}); },

    send: async (text, navigate) => {
      const message = text.trim();
      if (!message || get().busy) return;
      add('user', message);
      set({ busy: true });
      // Byte quotes the course, so the full lessons must be here first (usually fetched when the chat opened).
      await loadLessons().catch(() => {});

      if (!assistantConfigured) {
        // Free mode: answer on the device. A short pause so it reads like a reply, not a flash.
        await new Promise(r => setTimeout(r, 450 + Math.random() * 350));
        try {
          const { localReply } = await import('./local');
          const out = localReply(message, navigate);
          // On-device Byte couldn't answer well: let the free AI model try, with the course notes.
          const ai = out.ask && freeBrainConfigured ? await askFreeBrain(get().items, out.ask.notes) : null;
          if (ai) {
            out.actions.forEach(a => add('action', a));
            add('byte', ai, ['Quiz me', 'Make me a plan']);
            (await import('./memory')).session.misses = 0;
          } else show(out);
        } catch {
          add('error', 'Something went wrong. Try asking another way.');
        } finally {
          set({ busy: false });
        }
        return;
      }

      const turn: ApiMessage[] = [...trimmed(history), { role: 'user', content: message }];
      let answered = false;

      try {
        for (let round = 0; ; round++) {
          const reply = await callServer(turn);
          // Keep the whole content array: thinking and tool-use blocks must go back unchanged.
          turn.push({ role: 'assistant', content: reply.content as Anthropic.Beta.BetaContentBlockParam[] });

          const said = reply.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
          if (said) { add('byte', said); answered = true; }

          if (reply.stop_reason === 'refusal') { if (!said) add('byte', 'I can’t help with that one. Is there something about Bitborne or coding I can do instead?'); break; }

          const calls = reply.content.filter(b => b.type === 'tool_use');
          if (reply.stop_reason !== 'tool_use' || !calls.length) break;
          if (round >= MAX_TOOL_ROUNDS) { add('error', 'That took too many steps. Try asking in a simpler way.'); break; }

          // Every tool call gets a result, all in ONE user message.
          const results: ToolResult[] = calls.map(call => {
            const out = runTool(call.name, call.input, navigate);
            if (out.action) add('action', out.action);
            return { type: 'tool_result', tool_use_id: call.id, content: JSON.stringify(out.result), is_error: out.isError || undefined };
          });
          turn.push({ role: 'user', content: results });
        }
        history = turn;
      } catch (err) {
        // The failed turn is not saved, so the next message starts from the last good state.
        // Server down, busy or out of today's budget: answer on the device instead, if we can.
        if (!answered) {
          try {
            const { localReply } = await import('./local');
            const out = localReply(message, navigate);
            if (out.said.length) { show(out); return; }
          } catch { /* fall through to the error */ }
        }
        add('error', err instanceof Error ? err.message : 'Something went wrong.');
      } finally {
        set({ busy: false });
      }
    },
  };
});
