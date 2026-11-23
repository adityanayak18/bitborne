'use client';
/** Today: the home tab. Shows the active track, today's quest and the way into the lesson. */
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import { TopBar } from '@/components/AppShell';
import { languageInfo, LEVELS } from '@/game/content/catalog';
import { levelProgress } from '@/game/engine';
import { trackView, useHydrated, useProgress } from '@/game/progressStore';
import { useSync } from '@/game/sync/cloudSync';
import { useDailyResetCountdown } from '@/game/useCountdown';
import { useAuth } from '@/lib/auth';

const CARD_KEY = 'bitborne-save-card-hidden-until';

/**
 * For guests who have started playing: a nudge to sign in so progress isn't tied to one device.
 * "Not now" hides it for a week.
 */
function SaveProgressCard({ tasksDone }: { tasksDone: number }) {
  const status = useAuth(s => s.status);
  const [hiddenUntil, setHiddenUntil] = useState<number | null>(null);
  useEffect(() => {
    try { setHiddenUntil(Number(localStorage.getItem(CARD_KEY) ?? 0)); } catch { setHiddenUntil(0); }
  }, []);
  const hide = () => {
    const until = Date.now() + 7 * 24 * 3600 * 1000;
    try { localStorage.setItem(CARD_KEY, String(until)); } catch { /* private mode: hide for this visit only */ }
    setHiddenUntil(until);
  };
  const show = status === 'signedOut' && tasksDone > 0 && hiddenUntil !== null && Date.now() > hiddenUntil;
  return (
    <AnimatePresence>
      {show && (
        <motion.section aria-label="Save your progress" initial={{ opacity: 0, y: 12, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, scale: 0.95 }}
          className="panel pop-lime rounded-3xl p-5">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-quest-lime"><span aria-hidden>☁</span> Save your progress</p>
          <p className="mt-2 font-extrabold">Don’t lose your {tasksDone} task{tasksDone === 1 ? '' : 's'} of grind.</p>
          <p className="mt-1 text-sm text-white/60">Sign in and your streak, XP and tracks follow you to any device. Free, takes 10 seconds.</p>
          <div className="mt-4 flex gap-2">
            <Link href="/profile/" className="btn-quest">Sign in</Link>
            <button onClick={hide} className="btn-quest btn-ghost !w-auto !px-5">Not now</button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

const TrophyScene = dynamic(() => import('@/components/three/TrophyScene'), {
  ssr: false,
  loading: () => <div className="h-[280px] animate-pulse rounded-3xl bg-white/5" />,
});

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const s = useProgress(useShallow(st => ({
    xp: st.xp, activeRoadmapId: st.activeRoadmapId, enrollments: st.enrollments, timeZone: st.timeZone,
    unlockAll: st.unlockAll, activeTask: st.activeTask, tasksDone: st.counters.tasksCompleted,
  })));
  const reset = useDailyResetCountdown();
  const view = hydrated ? trackView(s) : null;
  const lp = levelProgress(s.xp);
  // A signed-in player's tracks may still be on their way from the cloud: don't send them to the picker yet.
  const authLoading = useAuth(a => a.status === 'loading');
  const syncReady = useSync(x => x.ready);

  // First visit (or after a reset): choose a language and level.
  useEffect(() => { if (hydrated && !authLoading && syncReady && !view) router.replace('/start/'); }, [hydrated, authLoading, syncReady, view, router]);

  const lang = view ? languageInfo(view.roadmap.language) : null;
  const levelName = view ? LEVELS.find(l => l.id === view.roadmap.level)?.name : '';
  const resuming = !!s.activeTask && s.activeTask.taskId === view?.nextTask?.id;

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-6">
      <TopBar />

      {/* Level bar */}
      <div>
        <div role="progressbar" aria-label="Progress to the next level" aria-valuemin={0} aria-valuemax={lp.needed} aria-valuenow={hydrated ? lp.into : 0}
          className="h-3 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-quest-pink to-quest-tang"
            initial={{ width: '0%' }} animate={{ width: `${hydrated ? Math.round(lp.ratio * 100) : 0}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
        <p className="mt-1.5 text-right font-mono text-xs text-white/50">{hydrated ? `${lp.into} / ${lp.needed} XP to level ${lp.level + 1}` : ' '}</p>
      </div>

      <TrophyScene className="h-[280px] w-full" tint={lang?.color} />

      {/* Ticker strip: decorative, so it's hidden from screen readers. */}
      <div aria-hidden className="marquee -mx-4 -rotate-1 border-y-2 border-black bg-quest-lime py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-black">
        <div>
          {[0, 1].map(k => <span key={k} className="pr-6">one quest a day ✦ keep the streak alive ✦ beat the bug monster ✦ level up for real ✦ write code not excuses ✦&nbsp;</span>)}
        </div>
      </div>

      <section aria-label="Today’s quest" className="panel pop-pink rounded-3xl p-5">
        {!view ? <div className="h-32 animate-pulse rounded-2xl bg-white/5" /> : (<>
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: lang!.color }}>
              <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg font-mono text-[11px] text-black" style={{ background: lang!.color }}>{lang!.glyph}</span>
              {lang!.name} · {levelName}
            </p>
            <Link href="/start/" className="text-xs text-white/50 underline-offset-4 hover:underline">Change track</Link>
          </div>

          {view.finished ? (<>
            <h1 className="mt-3 text-xl font-extrabold">Track complete 🎓</h1>
            <p className="mt-1 text-sm text-white/60">You finished {view.roadmap.title}. Pick your next challenge.</p>
            <Link href="/start/" className="btn-quest btn-pink mt-4">Choose a new track</Link>
          </>) : view.day ? (<>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <h1 className="text-xl font-extrabold">Day {view.day.dayIndex}: {view.day.title}</h1>
              <span className="shrink-0 font-mono text-xs text-white/50">resets in {reset.label}</span>
            </div>
            <p className="mt-1 text-sm text-white/60">{view.done} of {view.total} tasks done{view.nextTask ? ` · next: ${view.nextTask.title}` : ''}</p>
            <div aria-hidden className="mt-3 flex gap-1.5">
              {view.day.tasks.map((t, i) => <span key={t.id} className={`h-2 flex-1 rounded-full ${i < view.done ? 'bg-quest-lime' : 'bg-white/10'}`} />)}
            </div>
            <Link href="/play/today/" className={`btn-quest mt-5 ${view.day.isBoss ? 'btn-ember' : ''}`}>
              {resuming ? 'Continue' : view.day.isBoss ? '⚔ Fight the boss' : view.done ? 'Next task' : 'Start today’s quest'}
            </Link>
          </>) : (<>
            <h1 className="mt-3 text-xl font-extrabold">All clear for today ✨</h1>
            <p className="mt-1 text-sm text-white/60">Day {view.doneDays.size + 1} unlocks in <span className="font-mono text-white">{reset.label}</span>. Come back tomorrow to keep your streak.</p>
            <Link href="/map/" className="btn-quest btn-ghost mt-4">See the map</Link>
          </>)}
        </>)}
      </section>

      {hydrated && <SaveProgressCard tasksDone={s.tasksDone} />}
    </main>
  );
}
