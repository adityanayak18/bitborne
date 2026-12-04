'use client';
/**
 * The lesson screen: teach card → task → reward. Plays the next open task of the active
 * track, one after another, until the day is cleared.
 *
 * Boss fights add a monster with hit points (one per test or gauntlet step) and a
 * wall-clock deadline that keeps running if the app is backgrounded or reloaded.
 */
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Chest, Clock, Coin, Flame, Scroll, Star, Trophy } from '@/components/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useLessons } from '@/game/content/load';
import type { GauntletContent, LessonDay, LessonRoadmap, LessonTask } from '@/game/content/types';
import { trackView, useHydrated, useProgress, type CompletionResult } from '@/game/progressStore';
import { useBossCountdown, useTaskStopwatch, type Countdown } from '@/game/useCountdown';
import { haptic } from '@/lib/haptics';
import BugMonster from '@/components/BugMonster';
import Confetti from '@/components/Confetti';
import { CodeView, WebView } from './CodeViews';
import { StepView } from './StepViews';
import LessonSlides from './LessonSlides';
import { useSettings } from '@/lib/settings';

type Phase = 'lesson' | 'intro' | 'play' | 'result' | 'defeat';

const KIND_LABEL: Record<string, string> = {
  blocks: 'Block coding', quiz: 'Quick question', debug: 'Bug hunt', syntax: 'Write code', challenge: 'Challenge', boss: 'Boss fight',
};

// ─────────────────────── Boss HUD ───────────────────────

function BossHud({ name, hp, maxHp, clock }: { name: string; hp: number; maxHp: number; clock: Countdown | null }) {
  const reduced = useReducedMotion();
  const prev = useRef(hp);
  const [hit, setHit] = useState(0);
  useEffect(() => { if (hp < prev.current) setHit(h => h + 1); prev.current = hp; }, [hp]);

  return (
    <div className="panel mb-4 flex items-center gap-4 rounded-3xl p-4">
      <motion.div
        key={hit} aria-hidden className="shrink-0"
        animate={reduced ? {} : hit ? { x: [0, -8, 8, -5, 0], rotate: [0, -8, 8, 0], scale: [1, 0.85, 1.1, 1] } : { y: [0, -4, 0] }}
        transition={hit ? { duration: 0.45 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <BugMonster size={60} beaten={hp === 0} />
      </motion.div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-black uppercase tracking-wide text-red-300">{name}</p>
        <div
          role="progressbar" aria-label="Monster health" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}
          className="mt-1.5 h-3 overflow-hidden rounded-full bg-black/50 ring-1 ring-white/10"
        >
          <motion.div className="h-full rounded-full bg-gradient-to-r from-red-500 to-quest-ember" animate={{ width: `${(hp / maxHp) * 100}%` }} transition={{ type: 'spring', stiffness: 140, damping: 18 }} />
        </div>
        <p className="mt-1 text-xs text-white/50">{hp} of {maxHp} HP left</p>
      </div>
      {clock && (
        <p role="timer" aria-label="Time left" className={`font-mono text-2xl font-bold tabular-nums ${clock.urgent ? 'text-red-400' : 'text-quest-lime'}`}>{clock.label}</p>
      )}
    </div>
  );
}

// ─────────────────────── Gauntlet (boss for tracks without a runner) ───────────────────────

function Gauntlet({ content, seed, onSolved, onMiss, onProgress }: {
  content: GauntletContent; seed: string; onSolved: () => void; onMiss: () => void; onProgress: (done: number) => void;
}) {
  const [i, setI] = useState(0);
  const next = () => {
    onProgress(i + 1);
    haptic('success');
    if (i + 1 === content.steps.length) onSolved(); else setI(i + 1);
  };
  return (
    <div>
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-white/50">Strike {i + 1} of {content.steps.length}</p>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          <StepView step={content.steps[i]} seed={`${seed}:${i}`} onSolved={next} onMiss={onMiss} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────── Reward screen ───────────────────────

function RollingNumber({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, v => `+${Math.round(v)}`);
  useEffect(() => { const c = animate(mv, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1] }); return () => c.stop(); }, [mv, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

const STREAK_TEXT: Record<CompletionResult['streakEvent'], string | null> = {
  started: 'Streak started!', extended: 'Streak extended!', saved_by_freeze: 'Saved by a streak freeze!', reset: 'New streak started', unchanged: null,
};

function ResultPanel({ result, boss, last, onNext }: { result: CompletionResult; boss: boolean; last: boolean; onNext: () => void }) {
  const reduced = useReducedMotion();
  const { xp } = result;
  const rows = [
    { label: 'Task', value: xp.base, show: true },
    { label: 'Speed bonus', value: xp.speed, show: xp.speed > 0 },
    { label: 'Streak bonus', value: xp.streak, show: xp.streak > 0 },
    { label: 'Hints and misses', value: -xp.hintPenalty, show: xp.hintPenalty > 0 },
    { label: 'Achievements', value: result.achievementXp, show: result.achievementXp > 0 },
  ].filter(r => r.show);

  return (
    <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} className="panel pop-lime relative rounded-3xl p-6 text-center">
      <Confetti count={result.dayCleared || boss ? 60 : 30} seed={7} />
      <motion.p aria-hidden className="text-6xl" initial={reduced ? {} : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.1 }}>
        <span className="inline-block">{result.roadmapCleared ? <Scroll size={84} /> : boss ? <Trophy size={84} /> : result.dayCleared ? <Chest size={84} /> : <Star size={84} />}</span>
      </motion.p>
      <h2 className="mt-2 text-2xl font-black">
        {result.roadmapCleared ? 'Track complete!' : boss ? 'Monster defeated!' : result.dayCleared ? 'Day cleared!' : 'Nice work!'}
      </h2>

      <p className="mt-3 font-mono text-5xl font-bold text-quest-lime"><RollingNumber value={xp.total + result.achievementXp} /> <span className="text-2xl">XP</span></p>

      <ul className="mx-auto mt-4 grid max-w-[260px] gap-1 text-sm">
        {rows.map((r, i) => (
          <motion.li key={r.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.08 }} className="flex justify-between text-white/70">
            <span>{r.label}</span><span className={`font-mono font-bold ${r.value < 0 ? 'text-red-300' : 'text-white'}`}>{r.value > 0 ? `+${r.value}` : r.value}</span>
          </motion.li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm font-bold">
        {STREAK_TEXT[result.streakEvent] && <span className="rounded-xl bg-quest-ember/15 px-3 py-1.5 text-quest-ember ring-1 ring-quest-ember/30"><Flame size={16} className="mr-1 inline align-[-3px]" />{result.streak} · {STREAK_TEXT[result.streakEvent]}</span>}
        {result.coins > 0 && <span className="rounded-xl bg-[#f5b32f]/15 px-3 py-1.5 text-[#ffd98a] ring-1 ring-[#f5b32f]/40"><Coin size={16} className="mr-1 inline align-[-3px]" />+{result.coins} coins</span>}
        {result.leveledUp && <span className="rounded-xl bg-quest-pink/20 px-3 py-1.5 text-[#fff3dc] ring-1 ring-quest-pink/40"><Star size={16} className="mr-1 inline align-[-3px]" />Level {result.leveledUp.to}</span>}
        <span className="rounded-xl bg-white/5 px-3 py-1.5 text-white/60 ring-1 ring-white/10">{result.seconds}s</span>
      </div>

      <button autoFocus onClick={onNext} className="btn-quest mt-6">{last ? 'Back to home' : 'Next task'}</button>
    </motion.div>
  );
}

// ─────────────────────── The player ───────────────────────

interface Loaded { roadmap: LessonRoadmap; day: LessonDay; task: LessonTask }

export default function LessonPlayer() {
  const router = useRouter();
  const hydrated = useHydrated();
  const store = useProgress(useShallow(s => ({
    activeRoadmapId: s.activeRoadmapId, enrollments: s.enrollments, timeZone: s.timeZone, unlockAll: s.unlockAll,
    startTask: s.startTask, completeTask: s.completeTask, takeHint: s.takeHint, pauseTask: s.pauseTask, resumeTask: s.resumeTask,
  })));

  const lessons = useLessons();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [hits, setHits] = useState(0);       // boss: tests passed / steps cleared
  const [attempt, setAttempt] = useState(0); // remounts the task view on a boss retry
  const [empty, setEmpty] = useState(false);
  /** Where to return after re-reading the lesson from the header button. */
  const [backTo, setBackTo] = useState<Phase | null>(null);

  const isBoss = loaded?.task.kind === 'boss';
  const content = loaded?.task.content;
  const maxHp = !content ? 0 : content.type === 'gauntlet' ? content.steps.length : content.type === 'code' || content.type === 'web' ? content.tests.length : 1;

  const begin = useCallback((taskId: string) => {
    const active = useProgress.getState().startTask(taskId);
    if (!active) { router.replace('/'); return; }
    useProgress.getState().resumeTask();
    setHits(0);
    setPhase('play');
  }, [router]);

  /** Load a task: jump straight in if it's already running or has nothing to introduce. */
  const open = useCallback((taskId: string) => {
    const hit = lessons?.findLessonTask(taskId);
    if (!hit) { setEmpty(true); return; }
    setLoaded(hit);
    setResult(null);
    const running = useProgress.getState().activeTask?.taskId === taskId;
    // A new day starts with its lesson (once): read it, hear it, see it, then the tasks.
    const seen = useSettings.getState().seenLessons ?? [];
    const enr = useProgress.getState().enrollments[hit.roadmap.id];
    const dayStarted = hit.day.tasks.some(t => enr?.completedTaskIds.includes(t.id));
    if (!running && hit.day.lesson?.length && !dayStarted && !seen.includes(hit.day.id)) { setPhase('lesson'); return; }
    if (running || (!hit.task.teach && hit.task.kind !== 'boss')) begin(taskId); else setPhase('intro');
  }, [begin, lessons]);

  // Pick the first task once saved progress has loaded.
  useEffect(() => {
    if (!hydrated || !lessons || loaded || empty) return;
    const view = trackView(useProgress.getState());
    if (!view) { router.replace('/start/'); return; }
    if (view.nextTask) open(view.nextTask.id); else setEmpty(true);
  }, [hydrated, lessons, loaded, empty, open, router]);

  // Leaving the screen pauses a practice task (boss clocks keep running by design).
  useEffect(() => () => useProgress.getState().pauseTask(), []);

  const clock = useBossCountdown(useCallback(() => { haptic('warning'); setPhase(p => (p === 'play' ? 'defeat' : p)); }, []));
  const stopwatch = useTaskStopwatch();

  const solved = () => {
    const r = store.completeTask();
    if (!r) { setPhase('defeat'); return; }
    haptic(r.leveledUp || isBoss ? 'pop' : 'success');
    setResult(r);
    setPhase('result');
  };
  const miss = () => { store.takeHint(); haptic('warning'); };

  const next = () => {
    const view = trackView(useProgress.getState());
    if (result?.dayCleared || !view?.nextTask) { router.push('/'); return; }
    open(view.nextTask.id);
  };

  if (!hydrated || (!loaded && !empty)) {
    return <main className="mx-auto max-w-md px-4 py-6"><div className="h-64 animate-pulse rounded-3xl bg-white/5" /></main>;
  }

  if (empty || !loaded) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <p aria-hidden className="flex justify-center"><Star size={64} /></p>
        <h1 className="text-2xl font-extrabold">Nothing to play right now</h1>
        <p className="text-white/60">You’ve cleared everything that’s open. The next day unlocks at midnight.</p>
        <Link href="/" className="btn-quest !w-auto">Back to home</Link>
      </main>
    );
  }

  const { roadmap, day, task } = loaded;
  const view = trackView(store);
  /** The lesson is done (or skipped): mark it seen, then go to the task as usual. */
  const lessonDone = () => {
    const seen = useSettings.getState().seenLessons ?? [];
    if (!seen.includes(day.id)) useSettings.getState().set({ seenLessons: [...seen.slice(-60), day.id] });
    if (backTo) { setPhase(backTo); setBackTo(null); return; }
    if (!task.teach && task.kind !== 'boss') begin(task.id); else setPhase('intro');
  };
  const doneInDay = day.tasks.filter(t => view?.doneTasks.has(t.id)).length;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-8 pt-4">
      {/* Top bar: leave, progress through the day, clock */}
      <header className="mb-4 flex items-center gap-3">
        <Link href="/" aria-label="Leave lesson" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-lg ring-1 ring-white/10 hover:bg-white/10">✕</Link>
        <div role="progressbar" aria-label="Progress through today’s tasks" aria-valuemin={0} aria-valuemax={day.tasks.length} aria-valuenow={doneInDay} className="flex flex-1 gap-1.5">
          {day.tasks.map((t, i) => (
            <span key={t.id} className={`h-2.5 flex-1 rounded-full ${i < doneInDay ? 'bg-quest-lime' : t.id === task.id ? 'animate-pulse bg-[#fff3dc]/80' : 'bg-white/10'}`} />
          ))}
        </div>
        {day.lesson?.length && (phase === 'intro' || phase === 'result') ? (
          <button onClick={() => { setBackTo(phase); setPhase('lesson'); }} className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/15 hover:bg-white/15">Lesson</button>
        ) : null}
        {phase === 'play' && !isBoss && <span role="timer" aria-label="Time on this task" className="flex items-center gap-1 font-mono text-sm tabular-nums text-white/70"><Clock size={16} />{stopwatch}s</span>}
      </header>

      <p className="outlined text-xs font-bold uppercase tracking-widest text-quest-tang">{roadmap.title} · Day {day.dayIndex} · {phase === 'lesson' ? 'Lesson' : KIND_LABEL[task.kind]}</p>
      <h1 className="outlined mb-4 mt-1 text-2xl font-extrabold tracking-tight text-[#fffdf6]">{phase === 'lesson' ? day.title.replace(/^Boss:\s*/, 'Boss day: ') : task.title}</h1>

      <AnimatePresence mode="wait">
        {phase === 'lesson' && day.lesson && (
          <motion.div key="lesson" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <LessonSlides title={day.title} slides={day.lesson} onDone={lessonDone} doneLabel={backTo ? 'Back' : 'Start the tasks'} />
          </motion.div>
        )}
        {phase === 'intro' && (
          <motion.section key="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="panel rounded-3xl p-5">
            {isBoss ? (<>
              <motion.div className="mx-auto w-fit" animate={{ y: [0, -6, 0], rotate: [-3, 3, -3] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}><BugMonster size={128} /></motion.div>
              <h2 className="mt-2 text-center text-xl font-black text-red-300">{day.title}</h2>
              <p className="mt-2 text-center text-white/70">
                You have <strong className="text-white">{Math.round((day.bossSeconds ?? 0) / 60)} minutes</strong>. The clock starts when you do and does not stop, even if you leave.
              </p>
              <button onClick={() => begin(task.id)} className="btn-quest btn-ember mt-5">Fight!</button>
            </>) : (<>
              <p className="text-xs font-bold uppercase tracking-widest text-quest-gold">Learn</p>
              <p className="mt-2 text-lg leading-relaxed">{task.teach?.text}</p>
              {task.teach?.code && <pre className="code-block mt-3">{task.teach.code}</pre>}
              <button autoFocus onClick={() => begin(task.id)} className="btn-quest mt-5">Got it</button>
            </>)}
          </motion.section>
        )}

        {phase === 'play' && content && (
          <motion.section key={`play-${task.id}-${attempt}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            {isBoss && <BossHud name={day.title.replace(/^Boss:\s*/, '')} hp={maxHp - hits} maxHp={maxHp} clock={clock} />}
            <div className="panel rounded-3xl p-5">
              {content.type === 'gauntlet' ? (<>
                <p className="mb-3 text-white/70">{content.prompt}</p>
                <Gauntlet content={content} seed={task.id} onSolved={solved} onMiss={miss} onProgress={setHits} />
              </>)
                : content.type === 'code' ? <CodeView taskId={task.id} language={roadmap.language} content={content} onSolved={solved} onHint={store.takeHint} onResults={setHits} />
                : content.type === 'web' ? <WebView taskId={task.id} content={content} onSolved={solved} onHint={store.takeHint} onResults={setHits} />
                : <StepView step={content} seed={task.id} onSolved={solved} onMiss={miss} />}
            </div>
          </motion.section>
        )}

        {phase === 'result' && result && (
          <motion.section key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultPanel result={result} boss={!!isBoss} last={result.dayCleared || !trackView(useProgress.getState())?.nextTask} onNext={next} />
          </motion.section>
        )}

        {phase === 'defeat' && (
          <motion.section key="defeat" role="alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="panel rounded-3xl p-6 text-center">
            <div className="flex justify-center" aria-hidden><Clock size={72} /></div>
            <h2 className="mt-2 text-2xl font-black">Time’s up</h2>
            <p className="mt-2 text-white/70">The bug monster got away this time. Your code is saved, so you can pick up where you left off.</p>
            <button onClick={() => { setAttempt(a => a + 1); setPhase('intro'); }} className="btn-quest btn-ember mt-5">Try again</button>
            <Link href="/" className="mt-3 block text-sm text-white/60 underline-offset-4 hover:underline">Back to home</Link>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
