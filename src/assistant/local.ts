/**
 * Byte's free mode: a chatbot and study mentor that runs entirely on the device, with no
 * server and no API key.
 *
 * How a message is handled:
 *   1. It is tidied up (lower case, common short forms and typos fixed).
 *   2. If Byte asked something last turn ("ask your doubt", "want me to open it?", a review
 *      question), the message is read as the answer to that first.
 *   3. Otherwise it is matched against what Byte knows how to do, most specific first:
 *      safety, names, feelings, app actions (tracks, reminders, screens), mentoring (plans,
 *      weekly review, goals, review quizzes, study tips), coding questions (the concept
 *      notes, then a search over every lesson in the course), app questions and small talk.
 *   4. If nothing fits, Byte says so briefly and offers a few next steps as buttons, rather
 *      than repeating a list of commands.
 *
 * App actions use the SAME tools as the AI version (runTool in agent.ts), so every one is
 * validated the same way.
 */
import { findRoadmap, languageInfo, LEVELS, ROADMAPS } from '@/game/content/catalog';
import type { QuizStep } from '@/game/content/types';
import { localDayKey, type Language, type TrackLevel } from '@/game/engine';
import { trackView, useProgress } from '@/game/progressStore';
import { buildSnapshot, runTool } from './agent';
import { explainConcepts, onlyBasicConcepts } from './concepts';
import { memory, noteTopic, remember, session, type ReviewQuestion } from './memory';
import { searchCourse, type Hit } from './search';
import { lessonsNow } from '@/game/content/load';

/**
 * `ask` marks a reply the free AI model could improve: Byte didn't understand the message, or
 * only found course passages that may not fit exactly. When the free brain is set up, the app
 * sends the message to it with `notes` (those passages) and shows the AI's answer instead;
 * when it isn't, or it fails, this reply is shown as it is.
 */
export interface LocalReply { said: string[]; actions: string[]; chips?: string[]; ask?: { notes: string } }

const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The name to use: the one the player told Byte, else their account's first name. */
export function nameOf(): string | null {
  return memory().name ?? buildSnapshot().name ?? null;
}
const withName = (s: string) => { const n = nameOf(); return n ? `${s}, ${n}` : s; };

// ─────────────────────── Tidying ───────────────────────

const FIXES: [RegExp, string][] = [
  [/[’‘`]/g, "'"], [/[“”]/g, '"'],
  [/\bim\b/g, "i'm"], [/\bive\b/g, "i've"], [/\bdont\b/g, "don't"], [/\bcant\b/g, "can't"], [/\bwont\b/g, "won't"], [/\bdoesnt\b/g, "doesn't"], [/\bwhats\b/g, "what's"],
  [/\bu\b/g, 'you'], [/\bur\b/g, 'your'], [/\br\b/g, 'are'], [/\bpls|plz\b/g, 'please'], [/\bthx|tysm|ty\b/g, 'thanks'], [/\bwanna\b/g, 'want to'], [/\bgonna\b/g, 'going to'], [/\bidk\b/g, "i don't know"],
  [/\b(dout|douts|doubht|doubhts|dobut|doubts)\b/g, 'doubt'], [/\bquestn|qstn|ques\b/g, 'question'],
  [/\bprogam|programm\b/g, 'program'], [/\bfucntion|funtion|fuction\b/g, 'function'], [/\bvarible|varaible|variabel\b/g, 'variable'], [/\bloopes|lopps?\b/g, 'loops'],
  [/\bpyhton|pyton|phyton\b/g, 'python'], [/\bjava ?script\b/g, 'javascript'], [/\bc plus plus\b/g, 'c++'],
  [/\s+/g, ' '],
];
export function tidy(raw: string): string {
  let t = raw.toLowerCase();
  for (const [re, to] of FIXES) t = t.replace(re, to);
  return t.trim().replace(/[!.]+$/, '');
}

// ─────────────────────── Parsing ───────────────────────

function findLanguage(t: string): Language | null {
  if (/\b(javascript|js|node)\b/.test(t)) return 'js';
  if (/\b(python|py)\b/.test(t)) return 'python';
  if (/\bhtml\b/.test(t)) return 'html';
  if (/\bcss\b/.test(t)) return 'css';
  if (/\bjava\b/.test(t)) return 'java';
  if (/c\+\+|\bcpp\b/.test(t)) return 'cpp';
  if (/\bin c\b|\bc language\b|\bc programming\b|^c$|\bc (beginner|intermediate|advanced|master)\b|\b(switch|start|learn|try) (to )?c\b(?!\+)/.test(t)) return 'c';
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

/** Words that follow "I am" without being a name: "I am stuck", "I'm tired"… */
const NOT_NAMES = new Set(('a an the so very really not too just still also back here there new ready fine good great ok okay alright well bad sad happy glad tired sleepy bored stuck lost confused done finished learning trying going doing feeling sorry excited stressed nervous scared angry mad upset frustrated busy free sick hungry awake alive cool unsure confident better worse online home at in on from with your you me byte stupid dumb weak strong smart new beginner student kid boy girl coding studying working playing back thinking curious interested worried afraid anxious down lonely depressed annoyed fed hard easy fun boring confusing difficult interesting awesome amazing weird broken wrong right correct true false it that what how why sure').split(' '));

/** "I am Adi", "my name is Adi", "call me Adi" → "Adi". */
function findName(t: string): { name: string; rest: string } | null {
  const m = /\b(?:my name is|my name's|call me|i'm|i am|this is|it's)\s+([a-z][a-z'-]{1,19})\b/.exec(t);
  if (!m || NOT_NAMES.has(m[1])) return null;
  const strong = /my name|call me/.test(m[0]);
  const after = t.slice(m.index + m[0].length).trim();
  // "I'm adi" counts; "I'm learning…" doesn't (caught above); "it's/this is" only at the start of a short message.
  if (!strong && /^(this is|it's)/.test(m[0]) && m.index > 12) return null;
  if (!strong && after && !/^(and|,|here|from|\.|!|\?|by the way|btw)/.test(after) && after.split(' ').length > 3) return null;
  return { name: cap(m[1]), rest: (t.slice(0, m.index) + ' ' + after).trim() };
}

const SCREEN_WORDS: [RegExp, string, string][] = [
  [/\bmap\b|\broad ?map\b/, 'map', 'the map'],
  [/\b(progress|stats|statistics|achievements?|chart)\b/, 'progress', 'your progress'],
  [/\b(profile|settings|account)\b/, 'profile', 'your profile'],
  [/\b(tracks?|courses?|languages?|picker)\b/, 'tracks', 'the track picker'],
  [/\b(lesson|quest|task|play)\b/, 'lesson', 'today’s quest'],
  [/\b(home|today)\b/, 'today', 'home'],
];

const YES = /^(yes|yeah|yea|yep|yup|ya|sure|ok|okay|k|let's go|lets go|go|go ahead|do it|please|yes please|of course|definitely|alright|fine|sounds good)\b/;
const NO = /^(no|nope|nah|not now|later|no thanks|maybe later|never mind|nevermind|skip)\b/;
const QUESTIONY = /\?|^(what|how|why|when|where|which|who|is|are|can|could|does|do|should|explain|define|tell me|show me)\b|\b(meaning of|difference between|example of)\b/;

// ─────────────────────── Lesson helpers ───────────────────────

interface CurrentLesson { lesson?: null; reason?: string; title?: string; type?: string; task?: string; teachingNote?: { text: string; code?: string } | null; bossFightRunning?: boolean; day?: number; track?: string }
const currentLesson = () => runTool('get_current_lesson', {}, () => {}).result as CurrentLesson;
const activeLanguage = (): Language | null => ROADMAPS.find(r => r.id === useProgress.getState().activeRoadmapId)?.language ?? null;

function stuckReply(): LocalReply {
  const view = trackView(useProgress.getState());
  if (!view) return { said: ['You haven’t picked a track yet, so there’s no lesson to be stuck on. Want me to open the track picker?'], actions: [], chips: ['Open tracks'] };
  const lesson = currentLesson();
  if (lesson.lesson === null) {
    return lesson.reason === 'track finished'
      ? { said: ['You’ve finished this whole track! Want a suggestion for what to learn next?'], actions: [], chips: ['What should I learn next?'] }
      : { said: ['Nothing is open right now: your next day unlocks after midnight. Want a quick review question while you wait?'], actions: [], chips: ['Quiz me'] };
  }
  if (lesson.bossFightRunning) return { said: ['Boss fight in progress, so just a nudge: read the task again slowly and solve the smallest piece first. You’ve got this.'], actions: [] };
  const tip: Record<string, string> = {
    blocks: 'Find the line that has to run first, then build down one tile at a time. Some tiles are there to trick you, so not every tile belongs.',
    quiz: 'Cross out the options you know are wrong first, then compare the last two carefully. Say what the code does line by line.',
    spot: 'Read the code line by line and say out loud what each one does. The bug is usually tiny: a missing colon, a wrong name, an off-by-one.',
    syntax: 'Run your code early and often. Read the first error message carefully: it names the line.',
    challenge: 'Try it on a tiny example by hand first. Once you know the steps, turn each step into a line of code, and print things to check as you go.',
    boss: 'Break it into small pieces and solve them one at a time.',
  };
  const note = lesson.teachingNote?.text
    ? `\n\nThe key idea: ${lesson.teachingNote.text}${lesson.teachingNote.code ? `\n\`\`\`\n${lesson.teachingNote.code}\n\`\`\`` : ''}`
    : '';
  return {
    said: [`You’re on “${lesson.title}”${lesson.task ? `: ${lesson.task}` : '.'}\n\n${tip[lesson.type ?? ''] ?? tip.challenge}${note}\n\nStill stuck? The hint button inside the lesson gives a clue just for this task (it costs a little XP).`],
    actions: [], chips: ['Explain it more simply', 'Open lesson'],
  };
}

function nextReply(): string {
  const s = useProgress.getState();
  const view = trackView(s);
  if (view && !view.finished) {
    if (view.waitingForTomorrow) return `Today’s done on ${view.roadmap.title}. Nice! Your next day opens after midnight. Meanwhile, want a quick review question?`;
    session.pending = { kind: 'offer', action: 'open-lesson' };
    return `Keep going on ${view.roadmap.title}: day ${view.day?.dayIndex}${view.day?.title ? `, “${view.day.title}”` : ''} is waiting${view.done ? ` (${view.done} of ${view.total} tasks done)` : ''}. Shall I open it?`;
  }
  const done = new Set(Object.values(s.enrollments).filter(e => ROADMAPS.find(r => r.id === e.roadmapId)?.days.length === e.completedDayIds.length).map(e => e.roadmapId));
  const lang = view?.roadmap.language;
  const order: TrackLevel[] = ['beginner', 'intermediate', 'advanced', 'master'];
  const up = lang ? ROADMAPS.find(r => r.language === lang && order.indexOf(r.level) === order.indexOf(view!.roadmap.level) + 1) : undefined;
  const rec = up ?? ROADMAPS.find(r => !done.has(r.id) && r.level === 'beginner' && r.language !== lang);
  if (!rec) return 'You’ve cleared everything available right now. Legend. More tracks are coming.';
  session.pending = { kind: 'switch', language: rec.language, level: rec.level };
  return `${view?.finished ? 'Track cleared! ' : ''}I’d go for ${rec.title} next. ${rec.summary} Want me to set it up?`;
}

// ─────────────────────── Mentor ───────────────────────

const dayKeyAgo = (n: number) => localDayKey(new Date(Date.now() - n * 86_400_000), useProgress.getState().timeZone);

function planToday(): LocalReply {
  const s = buildSnapshot();
  const view = trackView(useProgress.getState());
  if (!view) return { said: ['First step: pick a track. Python Beginner is a great place to start if you’re new. Want me to open the track picker?'], actions: [], chips: ['Open tracks', 'Switch to Python beginner'] };
  const lines: string[] = [];
  if (view.finished) lines.push(`You’ve finished ${view.roadmap.title}! Today is a good day to start the next level.`);
  else if (view.waitingForTomorrow) lines.push(`You’ve already cleared today’s day on ${view.roadmap.title}. The next one opens after midnight.`, 'For today: a couple of review questions keep it fresh. Say “quiz me”.');
  else {
    const left = view.total - view.done;
    lines.push(`Today’s plan for ${view.roadmap.title}:`);
    lines.push(`• Day ${view.day?.dayIndex}, “${view.day?.title}”: ${plural(left, 'task')} left${left ? `, about ${Math.max(5, left * 2)} minutes` : ''}.`);
    if (view.day?.isBoss) lines.push('• It’s a boss day: start it when you have 10 focused minutes, because the clock keeps running.');
    lines.push(s.streak.activeToday ? `• Your ${s.streak.days}-day streak is safe for today ✓` : `• One task today keeps your streak alive${s.streak.days ? ` (${s.streak.days} days so far)` : ''}.`);
    lines.push('• Then one review question to lock in yesterday’s ideas.');
    session.pending = { kind: 'offer', action: 'open-lesson' };
  }
  const g = goalLine();
  if (g) lines.push('', g);
  return { said: [lines.join('\n')], actions: [], chips: view.waitingForTomorrow || view.finished ? ['Quiz me', 'What should I learn next?'] : ['Open lesson', 'Quiz me', 'How was my week?'] };
}

function weekReview(): LocalReply {
  const daily = useProgress.getState().daily;
  const sum = (from: number, to: number) => {
    let tasks = 0, minutes = 0, active = 0, best = { tasks: 0, key: '' };
    for (let i = from; i < to; i++) {
      const k = dayKeyAgo(i); const d = daily[k];
      if (!d?.tasks) continue;
      tasks += d.tasks; minutes += d.minutes; active++;
      if (d.tasks > best.tasks) best = { tasks: d.tasks, key: k };
    }
    return { tasks, minutes, active, best };
  };
  const now = sum(0, 7), before = sum(7, 14);
  if (!now.tasks) {
    return { said: [`No tasks in the last 7 days${before.tasks ? `, but you did ${plural(before.tasks, 'task')} the week before` : ''}. That’s okay, everyone takes breaks. The best restart is tiny: one task today. Want me to open it?`], actions: [], chips: ['Open lesson', 'Make me a plan'] };
  }
  session.pending = { kind: 'offer', action: 'plan' };
  const trend = !before.tasks ? 'a strong start' : now.tasks > before.tasks ? `up from ${before.tasks} the week before 📈` : now.tasks < before.tasks ? `a bit down from ${before.tasks} the week before` : 'the same as the week before';
  const bestDay = now.best.key ? new Date(`${now.best.key}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long' }) : '';
  const advice = now.active >= 5 ? 'You’re showing up almost every day, which is exactly how skills stick.' : now.active >= 3 ? 'Good rhythm. Try adding one more short day next week.' : 'Short daily practice beats long sessions now and then. Aim for 10 minutes a day this week.';
  return {
    said: [`Your last 7 days:\n• ${plural(now.tasks, 'task')} done, ${trend}\n• ${plural(now.active, 'active day')}, about ${plural(Math.round(now.minutes), 'minute')} of practice\n${bestDay ? `• Best day: ${bestDay} (${plural(now.best.tasks, 'task')})\n` : ''}\n${advice} Want a plan for today?`],
    actions: [], chips: ['Make me a plan', 'Quiz me'],
  };
}

/** How the player is doing against their goal, or null when they haven't set one. */
function goalLine(): string | null {
  const g = memory().goal;
  if (!g) return null;
  const r = ROADMAPS.find(x => x.id === g.roadmapId);
  const enr = useProgress.getState().enrollments[g.roadmapId];
  if (!r) return null;
  const left = r.days.length - (enr?.completedDayIds.length ?? 0);
  if (!left) return `🎯 Goal reached: you finished ${r.title}! Want to set the next one?`;
  const daysToGo = Math.ceil((new Date(`${g.byDay}T23:59:59`).getTime() - Date.now()) / 86_400_000);
  if (daysToGo < 0) return `🎯 Your goal date for ${r.title} has passed with ${plural(left, 'day')} still to go. No stress: say “set a goal” to pick a new date.`;
  return daysToGo >= left
    ? `🎯 Goal: finish ${r.title} by ${g.byDay}. ${plural(left, 'day')} left and ${plural(daysToGo, 'calendar day')} to go: you’re on track if you clear one day at a time.`
    : `🎯 Goal: finish ${r.title} by ${g.byDay}. That needs ${plural(left, 'more day')}, but only ${daysToGo} calendar days remain and one day opens per day. A new date of ${dayKeyFromNow(left)} would work.`;
}
const dayKeyFromNow = (n: number) => localDayKey(new Date(Date.now() + n * 86_400_000), useProgress.getState().timeZone);

function setGoal(days: number | null): LocalReply {
  const view = trackView(useProgress.getState());
  if (!view) return { said: ['Pick a track first, then we can set a goal for it. Want me to open the track picker?'], actions: [], chips: ['Open tracks'] };
  const left = view.roadmap.days.length - view.doneDays.size;
  if (!left) return { said: [`You’ve already finished ${view.roadmap.title}! Switch to the next track and set a goal there.`], actions: [], chips: ['What should I learn next?'] };
  if (days == null) {
    session.pending = { kind: 'goal-days' };
    return { said: [`Let’s set a goal for ${view.roadmap.title}. You have ${plural(left, 'day')} left, and one opens each calendar day. In how many days do you want to finish? (${left} is the fastest.)`], actions: [], chips: [`${left} days`, `${left + 7} days`, `${left * 2} days`] };
  }
  const real = Math.max(days, left);
  remember({ goal: { roadmapId: view.roadmap.id, byDay: dayKeyFromNow(real) } });
  const note = days < left ? ` ${days} days is too quick because one day opens per day, so I set it to ${left}.` : '';
  return { said: [`Goal set 🎯 Finish ${view.roadmap.title} by ${dayKeyFromNow(real)}.${note} That’s ${left} day${left === 1 ? '' : 's'} of lessons, so ${real > left ? 'you have a few spare days for busy days' : 'it means a lesson every single day'}. I’ll keep track and tell you how you’re doing.`], actions: [], chips: ['Make me a plan', 'Remind me at 6 pm'] };
}

/** A multiple-choice question from what the player has already learned, for spaced review. */
function reviewQuestion(): ReviewQuestion | null {
  const view = trackView(useProgress.getState());
  if (!view) return null;
  const r = lessonsNow()?.getLessonRoadmap(view.roadmap.id);
  if (!r) return null;
  const doneTasks = view.doneTasks;
  const upTo = view.day?.dayIndex ?? r.days.length;
  const pool: { q: QuizStep; from: string }[] = [];
  for (const d of r.days) {
    if (d.dayIndex > upTo) break;
    for (const t of d.tasks) {
      if (t.content.type === 'quiz' && t.content.options.length <= 4 && (doneTasks.has(t.id) || d.dayIndex < upTo)) pool.push({ q: t.content, from: `day ${d.dayIndex}, “${d.title}”` });
    }
  }
  if (!pool.length) {
    const first = r.days.find(d => d.id === view.day?.id)?.tasks.find(t => t.content.type === 'quiz');
    if (first && first.content.type === 'quiz') pool.push({ q: first.content, from: `day ${view.day!.dayIndex}, “${view.day!.title}” (a sneak peek)` });
  }
  if (!pool.length) return null;
  const { q, from } = pick(pool);
  return { prompt: q.prompt, code: q.code, options: q.options, answer: q.answer, explain: q.explain, from };
}

function askQuiz(): LocalReply {
  const q = reviewQuestion();
  if (!q) return { said: ['Pick a track first and I’ll quiz you on what you learn there. Want me to open the track picker?'], actions: [], chips: ['Open tracks'] };
  session.pending = { kind: 'quiz', q };
  const letters = 'ABCD';
  return {
    said: [`Review time! From ${q.from}:\n\n${q.prompt}${q.code ? `\n\`\`\`\n${q.code}\n\`\`\`` : ''}\n${q.options.map((o, i) => `${letters[i]}) ${o}`).join('\n')}\n\nAnswer with the letter.`],
    actions: [], chips: q.options.map((_, i) => letters[i]),
  };
}

function checkQuiz(t: string, q: ReviewQuestion): LocalReply | null {
  const letters = 'abcd';
  const m = /^\(?([a-d])\)?\b|^([1-4])\b/.exec(t);
  let given = m ? (m[1] ? letters.indexOf(m[1]) : Number(m[2]) - 1) : q.options.findIndex(o => o.toLowerCase() === t);
  if (given < 0 && /\b(skip|don't know|no idea|pass|give up)\b/.test(t)) given = -2;
  if (given === -1 || given >= q.options.length) return null;
  session.pending = null;
  const mem = memory();
  const right = given === q.answer;
  remember({ quizAsked: mem.quizAsked + 1, quizRight: mem.quizRight + (right ? 1 : 0) });
  const answer = `${'ABCD'[q.answer]}) ${q.options[q.answer]}`;
  const score = `(${mem.quizRight + (right ? 1 : 0)} of ${mem.quizAsked + 1} review questions right so far)`;
  const said = given === -2
    ? `No problem. The answer is ${answer}. ${q.explain}`
    : right ? `${pick(['Correct! 🎉', 'Yes! Spot on.', 'Nailed it!'])} ${q.explain} ${score}`
      : `Not quite. The answer is ${answer}. ${q.explain} ${score} Questions you miss are the ones worth reviewing again tomorrow.`;
  return { said: [said], actions: [], chips: ['Another one', 'Make me a plan'] };
}

const STUDY_TIPS = [
  'Little and often: 10 minutes every day beats an hour once a week. Your brain locks things in while you sleep.',
  'Type the code yourself instead of just reading it. Your fingers remember more than your eyes.',
  'When you get something wrong, say WHY it was wrong. That one sentence is where the learning happens.',
  'Explain the idea out loud as if teaching a friend (or me!). If you can explain it simply, you’ve got it.',
  'Change the example: if the lesson prints 5 stars, make it print 10, or a triangle. Playing with code makes it stick.',
  'Stuck for more than 10 minutes? Take a short walk, then come back. Fresh eyes spot bugs much faster.',
];

function feelingReply(t: string): LocalReply | null {
  // Safety first: anything that sounds like being in danger gets a caring answer and a pointer to real people.
  if (/\b(kill myself|suicid|want to die|hurt myself|self.?harm|end my life|no reason to live)\b/.test(t)) {
    return { said: ['I’m really glad you told me, and I’m sorry you’re feeling this way. I’m only a coding helper, so please talk to a grown-up you trust right now, like a parent, teacher or school counsellor. If you might be in danger, call your local emergency number. You matter, and people want to help you.'], actions: [] };
  }
  if (/\b(bully|bullied|bullying)\b/.test(t)) return { said: ['That sounds really hard, and it isn’t your fault. Please tell a parent or teacher you trust about it. They can actually help. I’m here for coding whenever you want a break.'], actions: [] };
  if (/\b(tired|sleepy|exhausted|no energy|worn out)\b/.test(t)) return { said: [`Rest is part of learning: your brain saves what you practised while you sleep. If you have 5 minutes, one small task keeps your streak going. If not, sleep wins${buildSnapshot().streak.freezes ? `, and you have ${plural(buildSnapshot().streak.freezes, 'streak freeze')} to cover a missed day` : ''}.`], actions: [], chips: ['Just one quick task', 'Remind me tomorrow at 6 pm'] };
  if (/\b(bored|boring)\b/.test(t)) return { said: ['Let’s fix that! Try a voyage to another island, take a review quiz, or peek at the boss fight at the end of your track. Changing the example in a lesson (make it print YOUR name) also makes it more fun.'], actions: [], chips: ['Quiz me', 'Open the map'] };
  if (/\b(exams?|tests? (tomorrow|today|coming|next week)|stressed|stress|pressure|anxious|nervous|worried|overwhelmed)\b/.test(t)) return { said: ['Exams and stress come first, and that’s completely fine. Your progress is saved and waits for you. If you want to keep the streak, one 2-minute task a day is enough. A tip that works for school too: study in short blocks, then take a real break.'], actions: [], chips: ['Just one quick task', 'Study tips'] };
  if (/\b(sad|down|upset|lonely|unhappy|bad day|not (good|great|well|ok|okay)|terrible|awful|crying)\b/.test(t)) return { said: ['I’m sorry you’re having a rough time. 💛 It can help to talk to someone you trust about it. If you’d like a distraction, we could do something small and easy together, like one review question.'], actions: [], chips: ['Quiz me', 'Tell me a joke'] };
  if (/\b(frustrat|angry|mad|annoyed|hate (coding|this|it)|give up|giving up|too hard|so hard|can't do (this|it)|i'm (bad|terrible|dumb|stupid) at)\b/.test(t)) return { said: ['That feeling means you’re working at the edge of what you know, which is exactly where learning happens. Every programmer gets stuck, all the time. Let’s shrink the problem: tell me which part is confusing, or I can walk you through the current task.'], actions: [], chips: ['I’m stuck on this task', 'Explain it more simply'] };
  if (/\b(happy|great|awesome|amazing|excited|good|fine|okay|ok|alright|not bad|pretty good|fantastic|wonderful|doing well)\b/.test(t)) return { said: [`${pick(['Love to hear it!', 'Awesome!', 'That’s great!'])} ${nextReply()}`], actions: [], chips: ['Yes, open it', 'Make me a plan'] };
  return null;
}

const JOKES = [
  'Why do programmers mix up Halloween and Christmas? Because Oct 31 = Dec 25. 🎃🎄',
  'Why did the computer go to the doctor? It had a virus. 🤒',
  'How many programmers does it take to change a light bulb? None, that’s a hardware problem. 💡',
  'Why was the JavaScript developer sad? Because they didn’t Node how to Express themselves.',
  'There are 10 kinds of people: those who understand binary and those who don’t.',
  'Why do Python programmers wear glasses? Because they can’t C. 👓',
];

// ─────────────────────── Coding answers ───────────────────────

function formatHit(h: Hit, lead: string): string {
  return `${lead}\n${h.text}${h.code ? `\n\`\`\`\n${h.code}\n\`\`\`` : ''}\n\n(From ${h.where}.)`;
}

/** Answers a coding question from the concept notes, else from the course itself. Null if neither knows. */
function answerCoding(t: string, lang: Language | null, followUp = false): LocalReply | null {
  const prefer = findLanguage(t) ?? lang;
  if (!followUp) {
    session.shown = 0;
    const concept = explainConcepts(t, prefer);
    if (concept) {
      session.lastTopic = concept.split('\n')[0];
      session.lastQuery = t;
      noteTopic(session.lastTopic);
      const reply: LocalReply = { said: [`${concept}\n\nTry it yourself: paste it into the Workshop and press Run.`], actions: [], chips: ['Another example', 'Quiz me'] };
      // The notes explain what an idea IS. A "why does my code…" or "it doesn't work" question
      // needs an answer to that exact problem, so the AI gets it (with the notes), when it's on.
      // A note written for this exact question ("print versus return" for None) is kept.
      if (isProblem(t) && onlyBasicConcepts(t)) reply.ask = { notes: `${concept}\n\n${courseNotes(t, prefer)}`.slice(0, 3000) };
      return reply;
    }
  }
  // A follow-up shows the next passage the player hasn't seen yet, from the same language.
  const offset = followUp ? session.shown : 0;
  const h = searchCourse(t, prefer, offset + 1, followUp)[offset];
  if (!h) return null;
  session.shown = offset + 1;
  session.lastTopic = h.where;
  session.lastQuery = t;
  noteTopic(h.text.split(/[.:]/)[0].slice(0, 40));
  const lead = followUp ? 'Here’s another way the course puts it:' : pick(['Here’s how the course explains it:', 'Good question! From your lessons:', 'This one’s in the course:']);
  return {
    said: [formatHit(h, lead)], actions: [], chips: ['Another example', 'Explain it more simply'],
    ask: { notes: courseNotes(t, prefer) },
  };
}

const courseNotes = (t: string, prefer: Language | null) =>
  searchCourse(t, prefer, 3, true).map(x => `${x.where}\n${x.text}${x.code ? `\n${x.code}` : ''}`).join('\n\n');

/** A question about a specific problem ("why does it print None?"), not about what an idea is. */
export function isProblem(t: string): boolean {
  return /\b(why|wrong|errors?|bugs?|broken|crash\w*|stuck|never|forever|keeps?|instead|weird|strange|fix|none|undefined|null|nan)\b|\b(doesn'?t|does not|isn'?t|is not|won'?t|not)\s+(work|run|stop|print|show|change)/.test(t);
}

function simpler(): LocalReply {
  const lesson = currentLesson();
  if (session.lastQuery) {
    const hits = searchCourse(session.lastQuery, activeLanguage(), 3);
    const short = hits.map(h => h.text).sort((a, b) => a.length - b.length)[0];
    if (short) return { said: [`In short: ${short}\n\nThe trick is to try it on the smallest possible example. Change one thing, run it, and see what happens.`], actions: [], chips: ['Another example'] };
  }
  if (lesson.teachingNote?.text) return { said: [`The one idea to hold on to for “${lesson.title}”: ${lesson.teachingNote.text}${lesson.teachingNote.code ? `\n\`\`\`\n${lesson.teachingNote.code}\n\`\`\`` : ''}`], actions: [], chips: ['I’m stuck on this task'] };
  return { said: ['Tell me which word or line is confusing, and I’ll explain just that bit.'], actions: [] };
}

// ─────────────────────── App questions ───────────────────────

const FAQ: [RegExp, () => string][] = [
  [/\bfreez/, () => {
    const f = buildSnapshot().streak.freezes;
    return `Every 7th day of a streak earns a streak freeze (you can hold up to 3). If you miss a day, a freeze is used automatically and your streak survives. You have ${f} right now.`;
  }],
  [/\bstreak/, () => {
    const s = buildSnapshot().streak;
    return `Do at least one new task each day and your streak grows. Every 7th day earns a freeze that covers a missed day. You’re on ${plural(s.days, 'day')} (best: ${s.best})${s.activeToday ? ', and today already counts ✓' : '. One task today keeps it alive'}.`;
  }],
  [/\b(xp|level up|points|score)\b/, () => {
    const s = buildSnapshot();
    return `Each task gives XP, plus a speed bonus for beating the par time, plus 1% per streak day (up to 30%). Hints and wrong answers trim it a little, never below 40%. Replays earn nothing. You’re level ${s.level} with ${s.xpToNextLevel} XP to the next one.`;
  }],
  [/\b(coins?|gold|shop|buy)\b/, () => `Coins come from voyages: chests, pirates and coins at sea. Spend them in the shop on hats, sails and pets for your hero. You have ${useProgress.getState().gold} gold.`],
  [/\bboss/, () => 'The last day of every track is a boss fight: one big challenge against a clock. The clock keeps ticking even if you leave, so start it when you have a few focused minutes. I go quiet during a fight so it stays fair.'],
  [/\b(voyage|sail|boat|island|pirate)/, () => 'Each island is a language. Tap “Set sail” to take your boat to another island. Watch out for pirates and grab the coins and chests on the way!'],
  [/\b(unlock|locked|tomorrow|next day|why can't|binge|more days)\b/, () => {
    const s = buildSnapshot();
    const wait = s.track?.nextDayOpensTomorrow ? ' Your next day opens after midnight.' : '';
    return `One new day opens per calendar day, and only after the day before is cleared. Short daily practice sticks much better than cramming.${wait}`;
  }],
  [/\b(sign ?in|log ?in|guest|sync|devices?|backup|save)\b/, () => 'Without an account you’re a guest and progress lives on this device. Signing in (Profile tab) is optional, with Google or email, and keeps your progress safe across devices.'],
  [/\b(compiler|workshop|run my code|where does .* run|offline)\b/, () => 'Python and JavaScript run right on your device in the Workshop, no internet needed after the first load. HTML and CSS have a live preview. C, C++ and Java tracks use blocks, questions and bug hunts for now.'],
  [/\b(hint|solution|answer) (cost|price)|cost.*(hint|solution)/, () => 'In a lesson, the hint button and “show solution” each trim that task’s XP a bit. Worth it when you’re truly stuck: learning beats points.'],
];

function progressReply(): LocalReply {
  const s = buildSnapshot();
  const xp = useProgress.getState().languageXp;
  const strongest = Object.entries(xp).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0];
  const parts = [`Level ${s.level}`, `${s.xp} XP`, `${s.streak.days}-day streak`, plural(s.totals.tasksCompleted, 'task') + ' done'];
  const track = s.track ? `\nOn ${s.track.title} you’ve cleared ${s.track.daysCleared} of ${s.track.daysTotal} days.` : '';
  const best = strongest?.[1] ? `\nYour strongest language so far: ${languageInfo(strongest[0] as Language).name}.` : '';
  const m = memory();
  const quiz = m.quizAsked ? `\nReview questions: ${m.quizRight} of ${m.quizAsked} right.` : '';
  const cheer = s.streak.days >= 7 ? ' That streak is seriously impressive.' : s.totals.tasksCompleted === 0 ? ' Your first task is the hardest one. After that it snowballs.' : ' Keep stacking those days.';
  const g = goalLine();
  return { said: [`${parts.join(' · ')}.${track}${best}${quiz}${g ? `\n${g}` : ''}\n${cheer.trim()}`], actions: [], chips: ['How was my week?', 'Set a goal'] };
}

// ─────────────────────── Router ───────────────────────

export function localReply(raw: string, navigate: (path: string) => void): LocalReply {
  let t = tidy(raw);
  const said: string[] = [];
  const actions: string[] = [];
  const tool = (name: string, input: Record<string, unknown>) => {
    const out = runTool(name, input, navigate);
    if (out.action) actions.push(out.action);
    return out;
  };
  const done = (r: LocalReply | string, chips?: string[]): LocalReply => {
    const out: LocalReply = typeof r === 'string' ? { said: [r], actions: [], chips } : r;
    session.misses = 0;
    return { said: [...said, ...out.said].filter(Boolean), actions: [...actions, ...out.actions], chips: out.chips ?? chips, ask: out.ask };
  };
  if (!t) return done('I’m listening. What’s on your mind?');

  // ── 1. Safety and feelings that can't wait.
  if (/\b(kill myself|suicid|want to die|hurt myself|self.?harm|end my life|bully|bullied)\b/.test(t)) return done(feelingReply(t)!);

  // ── 2. Names: "hi byte, I'm Adi".
  const named = findName(t);
  if (named) {
    const before = memory().name;
    remember({ name: named.name });
    said.push(before && before !== named.name ? `Got it, I’ll call you ${named.name} from now on.` : `Nice to meet you, ${named.name}! I’m Byte, your coding sidekick.`);
    t = named.rest.replace(/^(hi|hey|hello|yo|hiya|byte|,|\s)+/g, '').replace(/^(and|,)\s*/, '').trim();
    if (!t || /^(byte|here|,)$/.test(t)) return done(nextReply(), ['Yes, open it', 'What can you do?']);
  }
  if (/\b(what's|what is|do you know|say|remember) my name\b/.test(t)) {
    const n = nameOf();
    if (n) return done(`You’re ${n}! I remember. 😊`);
    session.pending = { kind: 'name' };
    return done('I don’t know yet! What should I call you?');
  }

  // ── 3. Answers to what Byte asked last turn.
  const p = session.pending;
  session.pending = null;
  if (p) {
    if (p.kind === 'quiz') {
      const r = checkQuiz(t, p.q);
      if (r) return done(r);
      if (t.length <= 3) { session.pending = p; return done('Answer with A, B, C or D (or say “skip”).', p.q.options.map((_, i) => 'ABCD'[i])); }
    }
    if (p.kind === 'name' && /^[a-z][a-z'-]{1,19}$/.test(t) && !NOT_NAMES.has(t)) {
      remember({ name: cap(t) });
      return done(`Nice to meet you, ${cap(t)}! ${nextReply()}`);
    }
    if (p.kind === 'goal-days') {
      const n = /(\d{1,3})\s*(weeks?|w)\b/.exec(t) ? Number(/(\d{1,3})/.exec(t)![1]) * 7 : /(\d{1,3})/.exec(t) ? Number(/(\d{1,3})/.exec(t)![1]) : null;
      if (n) return done(setGoal(n));
    }
    if (p.kind === 'feeling') { const r = feelingReply(t); if (r) return done(r); }
    if (YES.test(t) || /^(open it|yes,? open it)/.test(t)) {
      if (p.kind === 'offer') {
        if (p.action === 'open-lesson') { tool('open_screen', { screen: 'lesson' }); return done('Opening it now. Have fun! 🚀'); }
        if (p.action === 'open-tracks') { tool('open_screen', { screen: 'tracks' }); return done('Here are all the tracks.'); }
        if (p.action === 'quiz') return done(askQuiz());
        if (p.action === 'plan') return done(planToday());
      }
      if (p.kind === 'switch') {
        tool('switch_track', { language: p.language, level: p.level });
        const r = findRoadmap(p.language as Language, p.level as TrackLevel);
        session.pending = { kind: 'offer', action: 'open-lesson' };
        return done(`Done! You’re on ${r?.title ?? 'the new track'} now. Your other progress is saved. Shall I open the first lesson?`, ['Yes, open it']);
      }
      if (p.kind === 'doubt') return done('Go ahead, type your doubt and I’ll do my best.');
    }
    if (NO.test(t) && p.kind !== 'doubt') return done(pick(['No problem!', 'Okay, maybe later.', 'Sure thing.']) + ' I’m here whenever you need me.');
    if (p.kind === 'doubt') {
      if (/\b(today'?s? lesson|this (task|lesson|one)|current|the lesson|my task)\b/.test(t)) return done(stuckReply());
      if (/\bhow bitborne works|\bthe app\b|\bgame\b/.test(t)) return done('Ask me anything about the app: streaks, XP, coins, boss fights, voyages, or why days unlock one at a time.', ['How do streaks work?', 'What are boss fights?']);
      if (/^explain a coding idea$/.test(t)) { session.pending = { kind: 'doubt' }; return done('Which idea? For example “what is a variable”, “how do loops work in Python” or “explain recursion”.'); }
      const r = answerCoding(t, activeLanguage());
      if (r) return done(r);
    }
  }

  // ── 4. Small talk that must win over the greeting check ("hey how are you").
  if (/\bhow (are|r) (you|u)\b|\bhow('s| is) it going\b|\bhow (have|r) you been\b|\bwhat'?s up\b|\bwassup|\bsup\b|\bhow do you do\b/.test(t)) {
    session.pending = { kind: 'feeling' };
    return done(`${said.length ? '' : pick(['Hey! ', 'Hi! ', ''])}${pick(['I’m doing great, thanks for asking!', 'All my circuits are happy today!', 'Feeling bright and buzzy!'])} ${pick(['How are you feeling today?', 'How’s your day going?', 'How about you?'])}`, ['Great!', 'A bit tired', 'Stressed about exams']);
  }

  // ── 5. "I have a few doubts" opens a question, it isn't one.
  if (/\b(doubt|question|query|ask you (something|a thing)|can i ask|may i ask)\b/.test(t) && t.split(' ').length <= 9 && !explainConcepts(t, null) && !/\b(what|how|why|which|when)\b.*\b(is|are|do|does|to)\b/.test(t)) {
    session.pending = { kind: 'doubt' };
    const lesson = currentLesson();
    const about = lesson.title ? ` Is it about today’s lesson (“${lesson.title}”), or something else?` : ' What’s it about?';
    return done(`${withName(pick(['Of course', 'Sure', 'Ask away']))}! One doubt at a time works best.${about}`, lesson.title ? ['About today’s lesson', 'Explain a coding idea', 'How Bitborne works'] : ['Explain a coding idea', 'How Bitborne works']);
  }

  // ── 6. Feelings ("I'm tired", "I'm bored", "exams this week").
  if (/\b(i'm|i am|i feel|feeling|i've been|so|really|kinda|very)\b/.test(t) || /^(tired|bored|sad|stressed|good|great|fine|ok|okay|meh|not (good|great|bad))\b/.test(t)) {
    const r = feelingReply(t);
    if (r && !/\b(stuck|confused|lost)\b/.test(t)) return done(r);
  }

  // ── 7. Things Byte can't do.
  if (/\b(delete|remove|close) (my )?account|\b(refund|payment|pay|subscription|billing|password)\b|reset (my )?progress/.test(t)) {
    if (/reset (my )?progress/.test(t)) return done('I can’t reset progress myself. It’s permanent, so it stays in your hands: Profile → Testing tools → Reset all progress.');
    return done(`That one’s outside what I can do from here. ${SUPPORT ? `Email ${SUPPORT} and a human will sort it out.` : 'Head to the Profile tab for account options.'}`);
  }

  // ── 8. Reminders.
  if (/\b(remind|reminders?|notifications?|notify|alarm|quiet hours?|teasers?|ping me)\b/.test(t)) {
    const times = findTimes(t);
    const off = /\b(turn off|switch off|disable|stop|no more|mute|don't|do not|pause)\b/.test(t);
    if (/\bteasers?\b/.test(t)) {
      tool('update_reminders', { boss_teasers: !off });
      return done(off ? 'Done. No more boss teasers.' : 'Boss teasers are on: you’ll get a heads-up the evening before a boss fight.');
    }
    if (/\bquiet\b/.test(t)) {
      if (times.length < 2) return done(`Your quiet hours are ${buildSnapshot().reminders.quietHours}. Tell me both ends, like “quiet hours 10 pm to 7 am”.`);
      tool('update_reminders', { quiet_start: hhmm(times[0]), quiet_end: hhmm(times[1]) });
      return done(`Quiet hours set to ${hhmm(times[0])}–${hhmm(times[1])}. I won’t ping you then.`);
    }
    if (off) { tool('update_reminders', { enabled: false }); return done('Reminders are off. Say “turn reminders on” any time to bring them back.'); }
    if (times.length) { tool('update_reminders', { enabled: true, study_time: hhmm(times[0]) }); return done(`Locked in: I’ll remind you at ${hhmm(times[0])} every day. Same time every day makes it a habit. 🔔`); }
    if (/\b(turn on|switch on|enable|start)\b/.test(t)) { tool('update_reminders', { enabled: true }); return done(`Reminders are on, daily at ${buildSnapshot().reminders.studyTime}.`); }
    const r = buildSnapshot().reminders;
    return done(`Reminders are ${r.enabled ? `on, daily at ${r.studyTime}` : 'off'}; quiet hours ${r.quietHours}. Want a different time? Say something like “remind me at 6 pm”.`, ['Remind me at 6 pm', 'Turn reminders off']);
  }

  // ── 9. Switch or start a track.
  const lang = findLanguage(t);
  if (lang && /\b(switch|start|change|learn|try|move|begin|take|enroll|join|pick|go to)\b/.test(t) && !QUESTIONY.test(t.replace(/^(can|could) (you|i)\b/, ''))) {
    const asked = findLevel(t);
    const s = useProgress.getState();
    const level = asked
      ?? ROADMAPS.find(r => r.language === lang && s.enrollments[r.id] && s.enrollments[r.id].completedDayIds.length < r.days.length)?.level
      ?? 'beginner';
    if (!findRoadmap(lang, level)) {
      const have = ROADMAPS.filter(r => r.language === lang).map(r => LEVELS.find(l => l.id === r.level)?.name);
      return done(`${languageInfo(lang).name} ${LEVELS.find(l => l.id === level)?.name} isn’t out yet. ${have.length ? `Available now: ${have.join(', ')}.` : ''}`);
    }
    tool('switch_track', { language: lang, level });
    const r = findRoadmap(lang, level)!;
    session.pending = { kind: 'offer', action: 'open-lesson' };
    return done(`${pick(['Let’s go!', 'Nice pick.', 'Love that.'])} You’re on ${r.title} now. Your progress on other tracks is saved. Want me to open today’s lesson?`, ['Yes, open it']);
  }

  // ── 10. Open a screen.
  if (/\b(open|show|go to|take me|bring me|navigate|view)\b/.test(t) && !/\b(show me (how|what|an? example|code))\b/.test(t)) {
    const hit = SCREEN_WORDS.find(([re]) => re.test(t));
    if (hit) { tool('open_screen', { screen: hit[1] }); return done(`Here’s ${hit[2]}.`); }
  }
  if (/^(just one quick task|one quick task)$/.test(t)) { tool('open_screen', { screen: 'lesson' }); return done('One task it is. Opening it now. 💪'); }
  if (/^(yes|yeah|yep|yup|sure|let's go|open it|yes,? open it|yes please)$/.test(t)) { tool('open_screen', { screen: 'lesson' }); return done('Opening today’s quest. Have fun!'); }

  // ── 11. Mentor.
  if (/\b(quiz me|test me|ask me (a )?question|review|revise|revision|practice question|another one|one more)\b/.test(t)) return done(askQuiz());
  if (/\b(plan|schedule|what (should|do|can) i (do|study) today|today'?s? (plan|goal)|make me a plan|where do i start)\b/.test(t)) return done(planToday());
  if (/\b(my week|this week|last week|weekly|how was my week|week review)\b/.test(t)) return done(weekReview());
  if (/\b(goal|target|deadline)\b|\b(finish|complete|done with)\b.*\b(in|within) \d{1,3} ?(days?|weeks?)\b/.test(t)) {
    if (/\b(what('s| is) my|show my|check my|how('s| is) my) goal\b/.test(t)) return done(goalLine() ?? 'You haven’t set a goal yet. Want to? Say “set a goal”.', ['Set a goal']);
    const n = /(\d{1,3})\s*(weeks?)\b/.exec(t) ? Number(/(\d{1,3})/.exec(t)![1]) * 7 : /(\d{1,3})\s*days?\b/.exec(t) ? Number(/(\d{1,3})/.exec(t)![1]) : null;
    return done(setGoal(n));
  }
  if (/\b(tips?|advice)\b|how (to|do i|can i) (learn|study|remember|get better|improve|focus|be better|code better)|learn faster|best way to learn/.test(t)) {
    const tips = [...STUDY_TIPS].sort(() => Math.random() - 0.5).slice(0, 3);
    return done(`Three tips from me:\n• ${tips.join('\n• ')}`, ['Make me a plan', 'Quiz me']);
  }
  if (/\b(motivat|inspire|encourage|cheer me|pep talk|i can't do it|i'm not good)\b/.test(t)) {
    const s = buildSnapshot();
    const proof = s.totals.tasksCompleted ? `You’ve already done ${plural(s.totals.tasksCompleted, 'task')}. That’s ${s.totals.tasksCompleted} times you figured something out.` : 'Everyone who codes today once wrote their very first line, just like you.';
    return done(`${proof} Coding is a skill, not a talent: it grows every time you practise, especially when it feels hard. One task today. You’ve got this! 💪`, ['Make me a plan', 'Open lesson']);
  }

  // ── 12. Follow-ups on the last explanation.
  if (session.lastQuery && /\b(another (example|one)|more examples?|show me more|more on that|tell me more|go on|continue)\b/.test(t)) {
    const r = answerCoding(session.lastQuery, activeLanguage(), true);
    if (r) return done(r);
    return done('That’s everything I have on it in my notes. Try changing the example yourself in the Workshop: change one thing, run it, see what happens.');
  }
  if (/\b(simpler|simply|simple words|easier|i don't (get|understand) (it|that)|didn't (get|understand)|confusing|explain (it |that )?again|eli5|like i'm (5|five))\b/.test(t)) return done(simpler());

  if (/^explain a coding idea$/.test(t)) { session.pending = { kind: 'doubt' }; return done('Which idea? For example “what is a variable”, “how do loops work in Python” or “explain recursion”.'); }
  if (/^how bitborne works$/.test(t)) return done('Ask me anything about the app: streaks, XP, coins, boss fights, voyages, or why days unlock one at a time.', ['How do streaks work?', 'What are boss fights?']);
  if (/\b(joke|make me laugh|something funny)\b/.test(t)) return done(pick(JOKES), ['Another joke', 'Quiz me']);
  if (/^(lol|haha+|hehe+|lmao|rofl|😂|🤣)/.test(t)) return done(pick(['Glad that landed! 😄', 'Hehe. Okay, back to coding?']), ['Open lesson', 'Another joke']);
  if (/\b(who (made|created|built) you|who are you|what are you|are you (real|a robot|an ai|human|a bot|alive))\b/.test(t)) return done('I’m Byte, the helper who lives inside Bitborne. I’m a small program running right on your device, so I don’t know everything, but I know this whole course inside out and I’m always happy to help.', ['What can you do?']);
  if (/\b(how old are you|your age)\b/.test(t)) return done('In robot years? About as old as your first lesson. 🤖');
  if (/\b(favou?rite (language|food|color|colour|game))\b/.test(t)) return done(pick(['Python, because it reads almost like English. But honestly, I love them all!', 'Lime green, obviously. Look at my face. 😄']));
  if (/\b(what can you do|what do you do|commands|menu|features)\b/.test(t)) return done(CAPABILITIES, ['Make me a plan', 'Quiz me', 'Explain loops']);

  // ── 13. Coding questions, from the concept notes or the course itself.
  const asksTracks = /\b(what (tracks|courses|languages)|which (tracks|languages))\b/.test(t);
  if (!asksTracks && (QUESTIONY.test(t) || /\b(logic|teach|example|meaning|write|code|program|difference|error|errors|syntax|how to)\b/.test(t))) {
    const r = answerCoding(t, lang ?? activeLanguage());
    if (r) return done(r);
  }

  // ── 14. Help with the lesson, recommendations, progress, the course list.
  if (/\b(stuck|hint|help me|don't get|confused|can't solve|how do i (solve|do)|this (task|lesson|one)|i'm lost|about today's lesson)\b/.test(t)) return done(stuckReply());
  if (/\b(what (should|do) i (learn|do)|next|recommend|suggest)\b/.test(t)) return done(nextReply(), session.pending ? ['Yes', 'Not now'] : undefined);
  if (/\b(how am i doing|my (progress|stats)|how far|summary|my level|good at|strengths?|weak)\b/.test(t)) return done(progressReply());
  if (/\b(what (tracks|courses|languages)|which (tracks|languages)|list|available)\b/.test(t)) {
    const byLang = new Map<string, string[]>();
    for (const r of ROADMAPS) byLang.set(languageInfo(r.language).name, [...(byLang.get(languageInfo(r.language).name) ?? []), LEVELS.find(l => l.id === r.level)!.name]);
    return done(`Here’s what’s live (14 days each):\n${[...byLang].map(([l, lv]) => `• ${l}: ${lv.join(', ')}`).join('\n')}\n\nSay “switch to …” and I’ll set it up.`);
  }
  for (const [re, answer] of FAQ) if (re.test(t)) return done(answer());

  // ── 15. Small talk.
  if (/\b(thanks|thank you|appreciate|you're the best|you rock)\b/.test(t)) return done(pick(['Anytime! 😊', 'You got it.', 'Happy to help. Now go crush that quest!']));
  if (/\b(bye|goodbye|see you|see ya|good ?night|gn|cya|later|gotta go|i'm leaving)\b/.test(t)) {
    const s = buildSnapshot();
    return done(`${pick(['See you soon', 'Bye for now', 'Catch you later'])}${nameOf() ? `, ${nameOf()}` : ''}! ${s.streak.activeToday ? 'Your streak is safe for today. 🔥' : 'Don’t forget one task today to keep your streak!'}`);
  }
  if (/\b(you're|you are|ur) (smart|cool|awesome|great|nice|funny|the best|amazing|helpful)\b/.test(t)) return done(pick(['Aww, thanks! You’re pretty awesome yourself. 💚', 'That made my circuits glow!']));
  if (/\b(you're|you are|ur) (dumb|stupid|useless|bad|annoying|boring)\b|\b(shut up|i hate you)\b/.test(t)) return done('Sorry I let you down. I’m still learning too! Try asking another way, or tap one of the buttons below.', ['I’m stuck on this task', 'Make me a plan']);
  if (/^(ok|okay|k|cool|nice|great|alright|got it|i see|oh|hmm+|wow)$/.test(t)) return done(pick(['👍', 'Cool!', 'Great!']) + ' Anything else I can help with?', ['Make me a plan', 'Quiz me']);
  if (/^(hi|hey|hello|yo|hiya|heya|howdy|gm|good (morning|evening|afternoon)|hola|namaste|byte)\b/.test(t)) {
    const n = nameOf();
    return done(`${pick(['Hey', 'Hi', 'Hello'])}${n ? ` ${n}` : ''}! ${nextReply()}`, ['Yes, open it', 'Make me a plan']);
  }

  // ── 16. Last try: a bare coding term ("recursion", "for loops in python") is still a question.
  if (t.split(' ').length <= 4) {
    const r = answerCoding(t, lang ?? activeLanguage());
    if (r) return done(r);
  }

  session.misses++;
  const notes = searchCourse(t, lang ?? activeLanguage(), 2, true).map(x => `${x.where}\n${x.text}`).join('\n\n');
  if (session.misses >= 2) return { said: [...said, `I’m still not getting it, sorry! Here’s what I’m best at:\n${CAPABILITIES}`], actions, chips: ['Make me a plan', 'Quiz me', 'I’m stuck on this task'], ask: { notes } };
  return { said: [...said, `${withName('Hmm, I’m not sure I understood that')}. Could you say it another way? For coding questions, name the idea, like “what is a for loop?”.`], actions, chips: ['Make me a plan', 'Quiz me', 'What can you do?'], ask: { notes } };
}

const CAPABILITIES = 'I can:\n• explain coding ideas, like “what is a variable?” or “how do loops work in Python?”\n• help with the task you’re on: “I’m stuck”\n• quiz you on what you’ve learned: “quiz me”\n• plan your day and review your week: “make me a plan”, “how was my week?”\n• set a goal: “I want to finish in 3 weeks”\n• switch tracks and set reminders: “switch to JavaScript”, “remind me at 7 pm”\n• chat when you’re tired, bored or stressed';
