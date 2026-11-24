'use client';
/** Today: the home tab. Shows the active track, today's quest and the way into the lesson. */
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import { Page, TopBar } from '@/components/AppShell';
import { languageInfo, LEVELS } from '@/game/content/catalog';
import { addDays, levelProgress, localDayKey } from '@/game/engine';
import { PLAY_LANGUAGES } from '@/game/run/playground';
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
  const firstName = useAuth(a => a.user?.displayName?.split(' ')[0] ?? null);
  const greeting = useGreeting();

  return (
    <Page>
      <TopBar />

      {/* Desktop hero: greeting on the left, level bar on the right. */}
      <header className="hidden items-end justify-between gap-8 lg:flex">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-bold uppercase tracking-[0.2em] text-white/45">{greeting}</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="display mt-2">
            {firstName ? <>Ready, <span style={{ color: 'var(--accent)' }}>{firstName}</span>?</> : <>Ready to <span style={{ color: 'var(--accent)' }}>level up</span>?</>}
          </motion.h1>
        </div>
        <div className="w-80 shrink-0">
          <div className="flex items-baseline justify-between font-mono text-sm">
            <span className="font-bold text-pink-200">Level {hydrated ? lp.level : '–'}</span>
            <span className="text-white/50">{hydrated ? `${lp.into} / ${lp.needed} XP` : ''}</span>
          </div>
          <div className="mt-2 h-4 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-quest-pink to-quest-tang" initial={{ width: '0%' }} animate={{ width: `${hydrated ? Math.round(lp.ratio * 100) : 0}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          </div>
        </div>
      </header>

      {/* Phones stack these in `order`; desktops lay them out on a 12-column grid. */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-flow-dense lg:grid-cols-12 lg:gap-8">

        {/* Level bar (phones; desktops show it in the hero) */}
        <div className="order-1 lg:hidden">
          <div role="progressbar" aria-label="Progress to the next level" aria-valuemin={0} aria-valuemax={lp.needed} aria-valuenow={hydrated ? lp.into : 0}
            className="h-3 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-quest-pink to-quest-tang"
              initial={{ width: '0%' }} animate={{ width: `${hydrated ? Math.round(lp.ratio * 100) : 0}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          </div>
          <p className="mt-1.5 text-right font-mono text-xs text-white/50">{hydrated ? `${lp.into} / ${lp.needed} XP to level ${lp.level + 1}` : ' '}</p>
        </div>

        {/* 3D trophy: top on phones, a tall column on the right on desktops. */}
        <div className="order-2 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1">
          <div className="panel relative h-full overflow-hidden rounded-[2rem] lg:min-h-[460px]">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1/2" style={{ background: `radial-gradient(60% 80% at 50% 0%, ${lang?.color ?? '#ff4fa3'}33, transparent)` }} />
            <TrophyScene className="h-[280px] w-full lg:h-full lg:min-h-[460px]" tint={lang?.color} />
            {hydrated && view && (
              <div className="absolute inset-x-5 bottom-5 hidden items-end justify-between lg:flex">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-white/45">Track progress</p>
                  <p className="font-mono text-3xl font-extrabold">{Math.round(view.progress * 100)}<span className="text-lg text-white/50">%</span></p>
                </div>
                <p className="text-right text-sm text-white/55">{view.doneDays.size} of {view.roadmap.days.length} days<br />cleared</p>
              </div>
            )}
          </div>
        </div>

        {/* Ticker strip: decorative, so it's hidden from screen readers. */}
        <div aria-hidden className="order-3 marquee -mx-4 -rotate-1 border-y-2 border-black py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-black lg:order-none lg:col-span-7 lg:mx-0 lg:rounded-2xl lg:border-2 lg:py-2.5 lg:text-sm" style={{ background: 'var(--accent)' }}>
          <div>
            {[0, 1].map(k => <span key={k} className="pr-6">one quest a day ✦ keep the streak alive ✦ beat the bug monster ✦ level up for real ✦ write code not excuses ✦&nbsp;</span>)}
          </div>
        </div>

        {/* Today's quest */}
        <section aria-label="Today’s quest" className="order-4 panel pop-pink glow-card rounded-3xl p-5 lg:order-none lg:col-span-7 lg:rounded-[2rem] lg:p-9" onPointerMove={spotlight}>
          {!view ? <div className="h-32 animate-pulse rounded-2xl bg-white/5" /> : (<>
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest lg:text-sm" style={{ color: lang!.color }}>
                <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg font-mono text-[11px] text-black lg:h-9 lg:w-9 lg:text-sm" style={{ background: lang!.color }}>{lang!.glyph}</span>
                {lang!.name} · {levelName}
              </p>
              <Link href="/start/" className="text-xs text-white/50 underline-offset-4 hover:underline lg:text-sm">Change track</Link>
            </div>

            {view.finished ? (<>
              <h2 className="mt-3 text-xl font-extrabold lg:mt-6 lg:text-4xl">Track complete 🎓</h2>
              <p className="mt-1 text-sm text-white/60 lg:mt-3 lg:text-base">You finished {view.roadmap.title}. Pick your next challenge.</p>
              <Link href="/start/" className="btn-quest btn-pink mt-4 lg:mt-8 lg:!w-auto lg:!px-10">Choose a new track</Link>
            </>) : view.day ? (<>
              <div className="mt-3 flex items-baseline justify-between gap-3 lg:mt-6">
                <h2 className="text-xl font-extrabold lg:text-4xl lg:tracking-tight">Day {view.day.dayIndex}: {view.day.title}</h2>
                <span className="shrink-0 font-mono text-xs text-white/50 lg:text-sm">resets in {reset.label}</span>
              </div>
              <p className="mt-1 text-sm text-white/60 lg:mt-3 lg:text-base">{view.done} of {view.total} tasks done{view.nextTask ? ` · next: ${view.nextTask.title}` : ''}</p>
              <div aria-hidden className="mt-3 flex gap-1.5 lg:mt-6 lg:gap-2.5">
                {view.day.tasks.map((t, i) => (
                  <motion.span key={t.id} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 + i * 0.08 }}
                    className={`h-2 flex-1 origin-left rounded-full lg:h-3 ${i < view.done ? '' : 'bg-white/10'}`} style={i < view.done ? { background: 'var(--accent)' } : undefined} />
                ))}
              </div>
              <Link href="/play/today/" className={`btn-quest mt-5 lg:mt-8 lg:!w-auto lg:!px-10 lg:!py-4 lg:text-lg ${view.day.isBoss ? 'btn-ember' : ''}`}>
                {resuming ? 'Continue' : view.day.isBoss ? '⚔ Fight the boss' : view.done ? 'Next task' : 'Start today’s quest'}
              </Link>
            </>) : (<>
              <h2 className="mt-3 text-xl font-extrabold lg:mt-6 lg:text-4xl">All clear for today ✨</h2>
              <p className="mt-1 text-sm text-white/60 lg:mt-3 lg:text-base">Day {view.doneDays.size + 1} unlocks in <span className="font-mono text-white">{reset.label}</span>. Come back tomorrow to keep your streak.</p>
              <div className="mt-4 flex flex-wrap gap-3 lg:mt-8">
                <Link href="/compiler/" className="btn-quest lg:!w-auto lg:!px-8">Practice in the compiler</Link>
                <Link href="/map/" className="btn-quest btn-ghost lg:!w-auto lg:!px-8">See the map</Link>
              </div>
            </>)}
          </>)}
        </section>

        {hydrated && <div className="order-5 lg:order-none lg:col-span-7"><SaveProgressCard tasksDone={s.tasksDone} /></div>}

        {/* Practice anything: shortcut into the compiler */}
        <section aria-label="Compiler" className="order-6 panel glow-card group rounded-3xl p-5 lg:order-none lg:col-span-7 lg:rounded-[2rem] lg:p-8" onPointerMove={spotlight}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white/45">Free practice</p>
              <h2 className="mt-1 text-2xl font-extrabold lg:text-3xl">Open the compiler</h2>
              <p className="mt-1 max-w-md text-sm text-white/60 lg:text-base">Write and run anything, any time. Pick a language and hit Run.</p>
            </div>
            <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-black font-mono text-xl font-black text-black shadow-[3px_4px_0_0_#000] transition-transform group-hover:rotate-6" style={{ background: 'var(--accent)' }}>{'</>'}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {PLAY_LANGUAGES.filter(l => l.ready).map((l, i) => (
              <motion.span key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                <Link href={`/compiler/?lang=${l.id}`} className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm font-bold ring-1 ring-white/10 transition-all hover:-translate-y-0.5 hover:bg-white/10">
                  <i aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />{l.name}
                </Link>
              </motion.span>
            ))}
          </div>
        </section>

        {/* This week */}
        <section aria-label="This week" className="order-7 panel rounded-3xl p-5 lg:order-none lg:col-span-7 lg:rounded-[2rem] lg:p-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-extrabold lg:text-xl">This week</h2>
            <Link href="/stats/" className="text-sm text-white/50 underline-offset-4 hover:underline">All stats →</Link>
          </div>
          <WeekStrip />
        </section>

        {/* Tip of the day */}
        <section aria-label="Tip of the day" className="order-8 panel pop-sun rounded-3xl p-5 lg:order-none lg:col-span-5 lg:col-start-8 lg:rounded-[2rem] lg:p-8">
          <span className="sticker">Tip of the day</span>
          <TipOfDay />
        </section>
      </div>
    </Page>
  );
}

/** Moves the card's soft spotlight to the pointer. */
function spotlight(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

/** "Good morning" etc., worked out after mount so it matches the player's clock. */
function useGreeting() {
  const [g, setG] = useState('Welcome back');
  useEffect(() => {
    const h = new Date().getHours();
    setG(h < 5 ? 'Late-night grind' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Late-night grind');
  }, []);
  return g;
}

/** The last 7 days: a bar per day sized by tasks done, today highlighted. */
function WeekStrip() {
  const daily = useProgress(st => st.daily);
  const tz = useProgress(st => st.timeZone);
  const hydrated = useHydrated();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!hydrated || !now) return <div className="mt-5 h-28 animate-pulse rounded-2xl bg-white/5" />;
  const today = localDayKey(now, tz);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const max = Math.max(1, ...days.map(d => daily[d]?.tasks ?? 0));
  return (
    <div className="mt-5 grid grid-cols-7 gap-2 lg:gap-3">
      {days.map((d, i) => {
        const n = daily[d]?.tasks ?? 0;
        const label = new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
        return (
          <div key={d} className="flex flex-col items-center gap-2" title={`${label}: ${n} task${n === 1 ? '' : 's'}`}>
            <div className="flex h-20 w-full items-end overflow-hidden rounded-xl bg-white/5 lg:h-24">
              <motion.div className="w-full rounded-xl" initial={{ height: 0 }} animate={{ height: `${n ? 18 + (n / max) * 82 : 0}%` }} transition={{ delay: 0.1 + i * 0.05, type: 'spring', stiffness: 140, damping: 18 }}
                style={{ background: d === today ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 45%, transparent)' }} />
            </div>
            <span className={`text-xs font-bold ${d === today ? 'text-white' : 'text-white/45'}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

const TIPS: { text: string; code?: string }[] = [
  { text: 'Read error messages from the bottom up: the last line says what went wrong, the line number says where.' },
  { text: 'Print things while you work. Checking a value beats guessing it.', code: 'print("total so far:", total)' },
  { text: 'Name variables for what they hold. `count` beats `c`, and future-you will thank you.' },
  { text: 'Stuck? Solve a tiny example by hand first, then turn each step into one line of code.' },
  { text: 'In Python, f-strings make printing painless.', code: 'name = "Ada"\nprint(f"Hi {name}, you have {3 * 7} XP")' },
  { text: 'Off-by-one bugs love loops. Check the first and the last pass of every loop.' },
  { text: 'Small steps win. Run your code after every few lines, not after fifty.' },
];
/** Picked after mount (the page is pre-rendered at build time, so the date must come from the player's clock). */
function TipOfDay() {
  const [tip, setTip] = useState<(typeof TIPS)[number] | null>(null);
  useEffect(() => setTip(TIPS[Math.floor(Date.now() / 86_400_000) % TIPS.length]), []);
  if (!tip) return <div className="mt-4 h-16 animate-pulse rounded-2xl bg-white/5" />;
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <p className="mt-4 text-lg font-bold leading-snug lg:text-xl">{tip.text}</p>
      {tip.code && <pre className="code-block mt-4">{tip.code}</pre>}
    </motion.div>
  );
}
