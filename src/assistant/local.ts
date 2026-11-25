/**
 * Byte's free mode: runs entirely on the device, no server and no API key.
 *
 * It recognises what the player is asking for (switch track, set a reminder, open a
 * screen, "I'm stuck", how streaks work, …) with plain pattern matching, and uses the
 * SAME tools as the AI version (runTool in agent.ts), so every action is validated the
 * same way. When the assistant server is configured, the AI version is used instead.
 */
import { findRoadmap, languageInfo, LEVELS, ROADMAPS } from '@/game/content/catalog';
import type { Language, TrackLevel } from '@/game/engine';
import { trackView, useProgress } from '@/game/progressStore';
import { buildSnapshot, runTool } from './agent';
import { explainConcepts } from './concepts';

export interface LocalReply { said: string[]; actions: string[] }

const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// ─────────────────────── Parsing ───────────────────────

function findLanguage(t: string): Language | null {
  if (/\b(javascript|js|node)\b/.test(t)) return 'js';
  if (/\b(python|py)\b/.test(t)) return 'python';
  if (/\bhtml\b/.test(t)) return 'html';
  if (/\bcss\b/.test(t)) return 'css';
  if (/\bjava\b/.test(t)) return 'java';
  if (/c\+\+|\bcpp\b/.test(t)) return 'cpp';
  if (/\bc\b(?!\+)/.test(t) || /\bc language\b/.test(t)) return 'c';
  return null;
}

function findLevel(t: string): TrackLevel | null {
  if (/\b(beginner|basic|basics|easy|starter)\b/.test(t)) return 'beginner';
  if (/\b(intermediate|medium)\b/.test(t)) return 'intermediate';
  if (/\b(advanced|hard)\b/.test(t)) return 'advanced';
  if (/\b(master|expert|pro)\b/.test(t)) return 'master';
  return null;
}

/** Every clock time in the text, in minutes after midnight: "6 pm", "18:30", "7am", "at 6". */
export function findTimes(t: string): number[] {
  const out: number[] = [];
  const re = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?(?=\b|\s|$)/g;
  for (const m of t.matchAll(re)) {
    let h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    const mer = m[3]?.[0];
    if (!m[2] && !mer && !/\b(at|to|till|until|from|by)\s*$/.test(t.slice(0, m.index))) continue; // a bare number isn't a time
    if (h > 23 || min > 59) continue;
    if (mer === 'p' && h < 12) h += 12;
    else if (mer === 'a' && h === 12) h = 0;
    else if (!mer && !m[2] && h >= 1 && h <= 6) h += 12; // "at 6" means the evening
    out.push(h * 60 + min);
  }
  return out;
}

const SCREEN_WORDS: [RegExp, string, string][] = [
  [/\bmap\b|\broad ?map\b/, 'map', 'the map'],
  [/\b(progress|stats|statistics|achievements?|chart)\b/, 'progress', 'your progress'],
  [/\b(profile|settings|account)\b/, 'profile', 'your profile'],
  [/\b(tracks?|courses?|languages?|picker)\b/, 'tracks', 'the track picker'],
  [/\b(lesson|quest|task|play)\b/, 'lesson', 'today’s quest'],
  [/\b(home|today)\b/, 'today', 'home'],
];

// ─────────────────────── Answers ───────────────────────

const FAQ: [RegExp, () => string][] = [
  [/\bfreez/, () => {
    const f = buildSnapshot().streak.freezes;
    return `Every 7th day of a streak earns a streak freeze (you can hold up to 3). If you miss a day, a freeze is used automatically and your streak survives. You have ${f} right now.`;
  }],
  [/\bstreak/, () => {
    const s = buildSnapshot().streak;
    return `Do at least one new task each day and your streak grows. Every 7th day earns a freeze that covers a missed day. You’re on ${s.days} day${s.days === 1 ? '' : 's'} (best: ${s.best})${s.activeToday ? ', and today already counts ✓' : ' — one task today keeps it alive'}.`;
  }],
  [/\b(xp|level|points|score)\b/, () => {
    const s = buildSnapshot();
    return `Each task gives base XP, plus a speed bonus for beating par time, plus 1% per streak day (up to 30%). Hints and wrong answers trim it a little, never below 40%. Replays earn nothing. You’re level ${s.level} with ${s.xpToNextLevel} XP to the next one.`;
  }],
  [/\bboss/, () => 'The last day of every track is a boss fight: one big challenge against a clock. The clock keeps ticking even if you leave, so start it when you have a few focused minutes. I go quiet during a fight so it stays fair.'],
  [/\b(unlock|locked|tomorrow|next day|why can.?t|binge|more days)\b/, () => {
    const s = buildSnapshot();
    const wait = s.track?.nextDayOpensTomorrow ? ' Your next day opens after midnight.' : '';
    return `One new day opens per calendar day, and only after the day before is cleared. Short daily practice sticks way better than cramming.${wait} (For testing, Profile → Testing tools can unlock days early.)`;
  }],
  [/\b(sign ?in|log ?in|guest|sync|devices?|backup|save)\b/, () => 'Without an account you’re a guest and progress lives on this device. Signing in (Profile tab) is optional: Google or email.'],
  [/\b(compiler|run my code|where does .* run|offline)\b/, () => 'Python and JavaScript run right on your device, no internet needed after the first load. HTML and CSS have a live preview. C, C++ and Java tracks use blocks, questions and bug hunts for now.'],
  [/\b(hint|solution|answer) (cost|price)|cost.*(hint|solution)/, () => 'In a lesson, the hint button and “show solution” each trim that task’s XP a bit. Worth it when you’re truly stuck — learning beats points.'],
];

function stuckReply(): string {
  const s = useProgress.getState();
  const view = trackView(s);
  if (!view) return 'You haven’t picked a track yet. Want me to open the track picker? Just say “open tracks”.';
  const lesson = runTool('get_current_lesson', {}, () => {}).result as { lesson?: null; reason?: string; title?: string; type?: string; teachingNote?: { text: string } | null; bossFightRunning?: boolean };
  if (lesson.lesson === null) return lesson.reason === 'track finished' ? 'You’ve finished this whole track! Say “what next” and I’ll suggest another.' : 'Nothing is open right now — your next day unlocks after midnight. Come back tomorrow and keep the streak going.';
  if (lesson.bossFightRunning) return 'Boss fight in progress, so just a nudge: read the task again slowly and solve the smallest piece first. You’ve got this.';
  const tip: Record<string, string> = {
    blocks: 'For block tasks, find the line that has to run first, then build down one tile at a time. Distractor tiles are in there on purpose, so not every tile belongs.',
    quiz: 'For questions, cross out the options you know are wrong first, then compare the last two carefully.',
    spot: 'For bug hunts, read the code line by line and say out loud what each one does. The bug is usually a tiny detail: a missing colon, a wrong name, an off-by-one.',
    syntax: 'Run your code early and often. Read the first error message carefully: it names the line.',
    challenge: 'Try it on a tiny input by hand first. Once you know the steps, turn each step into a line of code, and print things to check as you go.',
    boss: 'Break it into small pieces and solve them one at a time.',
  };
  const note = lesson.teachingNote?.text ? `\n\nThe key idea from the teach card: ${lesson.teachingNote.text}` : '';
  return `You’re on “${lesson.title}”. ${tip[lesson.type ?? ''] ?? tip.challenge}${note}\n\nStill stuck? The hint button inside the lesson gives a targeted clue (costs a little XP).`;
}

function nextReply(): string {
  const s = useProgress.getState();
  const view = trackView(s);
  if (view && !view.finished) {
    if (view.waitingForTomorrow) return `Today’s done on ${view.roadmap.title} — nice. Your next day opens after midnight. Meanwhile you could peek at the map or start a second track.`;
    return `Keep going on ${view.roadmap.title}: day ${view.day?.dayIndex}${view.day?.title ? `, “${view.day.title}”` : ''} is waiting. Say “open lesson” and I’ll take you there.`;
  }
  const done = new Set(Object.values(s.enrollments).filter(e => ROADMAPS.find(r => r.id === e.roadmapId)?.days.length === e.completedDayIds.length).map(e => e.roadmapId));
  const lang = view?.roadmap.language;
  const order: TrackLevel[] = ['beginner', 'intermediate', 'advanced', 'master'];
  const up = lang ? ROADMAPS.find(r => r.language === lang && order.indexOf(r.level) === order.indexOf(view!.roadmap.level) + 1) : undefined;
  const rec = up ?? ROADMAPS.find(r => !done.has(r.id) && r.level === 'beginner' && r.language !== lang);
  if (!rec) return 'You’ve cleared everything available right now. Legend. More tracks are coming.';
  return `${view?.finished ? 'Track cleared! ' : ''}I’d go for ${rec.title} next — ${rec.summary} Say “switch to ${languageInfo(rec.language).name} ${rec.level}” and I’ll set it up.`;
}

function progressReply(): string {
  const s = buildSnapshot();
  const parts = [`Level ${s.level}`, `${s.xp} XP`, `${s.streak.days}-day streak`, `${s.totals.tasksCompleted} task${s.totals.tasksCompleted === 1 ? '' : 's'} done`];
  const track = s.track ? ` On ${s.track.title} you’ve cleared ${s.track.daysCleared} of ${s.track.daysTotal} days.` : '';
  const cheer = s.streak.days >= 7 ? ' That streak is seriously impressive.' : s.totals.tasksCompleted === 0 ? ' Your first task is the hardest one — after that it snowballs.' : ' Keep stacking those days.';
  return `${parts.join(' · ')}.${track}${cheer}`;
}

// ─────────────────────── Router ───────────────────────

export function localReply(raw: string, navigate: (path: string) => void): LocalReply {
  const t = raw.toLowerCase().replace(/[’‘]/g, "'").trim();
  const said: string[] = [];
  const actions: string[] = [];
  const tool = (name: string, input: Record<string, unknown>) => {
    const out = runTool(name, input, navigate);
    if (out.action) actions.push(out.action);
    return out;
  };
  const reply = (text: string): LocalReply => ({ said: [...said, text], actions });

  // Things Byte can't do.
  if (/\b(delete|remove|close) (my )?account|\b(refund|payment|pay|subscription|billing|password)\b|reset (my )?progress/.test(t)) {
    if (/reset (my )?progress/.test(t)) return reply('I can’t reset progress myself — it’s permanent, so it stays in your hands: Profile → Testing tools → Reset all progress.');
    return reply(`That one’s outside what I can do from here. ${SUPPORT ? `Email ${SUPPORT} and a human will sort it out.` : 'Head to the Profile tab for account options.'}`);
  }

  // Reminders.
  if (/\b(remind|reminders?|notifications?|notify|alarm|quiet hours?|teasers?|ping me)\b/.test(t)) {
    const times = findTimes(t);
    const off = /\b(turn off|switch off|disable|stop|no more|mute|don't|do not|pause)\b/.test(t);
    if (/\bteasers?\b/.test(t)) {
      tool('update_reminders', { boss_teasers: !off });
      return reply(off ? 'Done — no more boss teasers.' : 'Boss teasers are on: you’ll get a heads-up the evening before a boss fight.');
    }
    if (/\bquiet\b/.test(t)) {
      if (times.length < 2) return reply(`Your quiet hours are ${buildSnapshot().reminders.quietHours}. Tell me both ends, like “quiet hours 10 pm to 7 am”.`);
      tool('update_reminders', { quiet_start: hhmm(times[0]), quiet_end: hhmm(times[1]) });
      return reply(`Quiet hours set to ${hhmm(times[0])}–${hhmm(times[1])}. I won’t ping you then.`);
    }
    if (off) {
      tool('update_reminders', { enabled: false });
      return reply('Reminders are off. Say “turn reminders on” any time to bring them back.');
    }
    if (times.length) {
      tool('update_reminders', { enabled: true, study_time: hhmm(times[0]) });
      return reply(`Locked in: I’ll remind you at ${hhmm(times[0])} every day.`);
    }
    if (/\b(turn on|switch on|enable|start)\b/.test(t)) {
      tool('update_reminders', { enabled: true });
      return reply(`Reminders are on, daily at ${buildSnapshot().reminders.studyTime}.`);
    }
    const r = buildSnapshot().reminders;
    return reply(`Reminders are ${r.enabled ? `on, daily at ${r.studyTime}` : 'off'}; quiet hours ${r.quietHours}. Want a different time? Say something like “remind me at 6 pm”.`);
  }

  // Switch or start a track.
  const lang = findLanguage(t);
  if (lang && /\b(switch|start|change|learn|try|move|begin|take|enroll|join|pick)\b/.test(t)) {
    const asked = findLevel(t);
    const s = useProgress.getState();
    const level = asked
      ?? ROADMAPS.find(r => r.language === lang && s.enrollments[r.id] && s.enrollments[r.id].completedDayIds.length < r.days.length)?.level
      ?? 'beginner';
    if (!findRoadmap(lang, level)) {
      const have = ROADMAPS.filter(r => r.language === lang).map(r => LEVELS.find(l => l.id === r.level)?.name);
      return reply(`${languageInfo(lang).name} ${LEVELS.find(l => l.id === level)?.name} isn’t out yet. ${have.length ? `Available now: ${have.join(', ')}.` : ''}`);
    }
    tool('switch_track', { language: lang, level });
    const r = findRoadmap(lang, level)!;
    return reply(`${pick(['Let’s go!', 'Nice pick.', 'Love that.'])} You’re on ${r.title} now. Your progress on other tracks is saved. Want me to open today’s lesson?`);
  }

  // Open a screen.
  if (/\b(open|show|go to|take me|bring me|navigate|view)\b/.test(t)) {
    const hit = SCREEN_WORDS.find(([re]) => re.test(t));
    if (hit) { tool('open_screen', { screen: hit[1] }); return reply(`Here’s ${hit[2]}.`); }
  }
  if (/^(yes|yeah|yep|sure|ok|okay|let's go|go)\b/.test(t)) { tool('open_screen', { screen: 'lesson' }); return reply('Opening today’s quest. Have fun!'); }

  // Coding questions ("explain palindrome and fibonacci", "how do loops work?"): explain the idea
  // with an example in the language they asked about, else their current track's language.
  const asksTracks = /\b(what (tracks|courses|languages)|which (tracks|languages))\b/.test(t);
  if (!asksTracks && (/\b(what|how|why|explain|logic|teach|example|mean|meaning|write|code|program|difference|tell me|show me|error|errors)\b/.test(t) || t.includes('?'))) {
    const active = ROADMAPS.find(r => r.id === useProgress.getState().activeRoadmapId)?.language ?? null;
    const answer = explainConcepts(t, lang ?? active);
    if (answer) return reply(`${answer}\n\nTry it yourself: paste it into the Workshop and press Run.`);
  }

  if (/\b(stuck|hint|help me|don't get|dont get|confused|can't solve|cant solve|how do i (solve|do)|this (task|lesson|one)|explain)\b/.test(t)) return reply(stuckReply());
  if (/\b(what (should|do) i (learn|do)|next|recommend|suggest)\b/.test(t)) return reply(nextReply());
  if (/\b(how am i doing|my (progress|stats)|how far|summary)\b/.test(t)) return reply(progressReply());
  if (/\b(what (tracks|courses|languages)|which (tracks|languages)|list|available)\b/.test(t)) {
    const byLang = new Map<string, string[]>();
    for (const r of ROADMAPS) byLang.set(languageInfo(r.language).name, [...(byLang.get(languageInfo(r.language).name) ?? []), LEVELS.find(l => l.id === r.level)!.name]);
    return reply(`Here’s what’s live:\n${[...byLang].map(([l, lv]) => `• ${l}: ${lv.join(', ')}`).join('\n')}\n\nSay “switch to …” and I’ll set it up.`);
  }

  for (const [re, answer] of FAQ) if (re.test(t)) return reply(answer());

  if (/\b(thanks|thank you|thx|ty|appreciate)\b/.test(t)) return reply(pick(['Anytime!', 'You got it.', 'Happy to help — now go crush that quest.']));
  if (/^(hi|hey|hello|yo|sup|hiya|gm|good (morning|evening|afternoon))\b/.test(t)) return reply(`${pick(['Hey!', 'Yo!', 'Hi hi!'])} ${nextReply()}`);
  if (/\b(who are you|what are you|what can you do|help)\b/.test(t)) return reply(CAPABILITIES);

  return reply(`Hmm, I didn’t catch that. ${CAPABILITIES}`);
}

const CAPABILITIES = 'I can:\n• switch tracks — “switch to JavaScript”\n• set reminders — “remind me at 7 pm”\n• open screens — “show my progress”\n• explain coding ideas — “explain palindromes”, “how do loops work?”\n• help when you’re stuck — “I’m stuck”\n• explain streaks, XP, freezes and boss fights';
