'use client';
/** Onboarding and track switcher: pick a language, then a level. */
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useState } from 'react';
import { findRoadmap, LANGUAGES, LEVELS, totalTasks } from '@/game/content/catalog';
import type { Language } from '@/game/engine';
import { useHydrated, useProgress } from '@/game/progressStore';
import { haptic } from '@/lib/haptics';

export default function StartPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const enroll = useProgress(s => s.enroll);
  const enrollments = useProgress(s => s.enrollments);
  const hasTrack = useProgress(s => !!s.activeRoadmapId);
  const signedOut = useAuth(s => s.status === 'signedOut');
  const [language, setLanguage] = useState<Language | null>(null);
  const lang = LANGUAGES.find(l => l.id === language);

  const choose = (roadmapId: string) => {
    enroll(roadmapId);
    haptic('success');
    router.push('/');
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-8 lg:max-w-6xl lg:px-12 lg:py-14">
      <div className="flex items-center justify-between">
        <p className="text-2xl font-extrabold tracking-tight">Bit<span className="text-quest-tang">borne</span></p>
        {hydrated && hasTrack && <button onClick={() => router.push('/')} className="text-sm text-white/60 underline-offset-4 hover:underline">Cancel</button>}
        {/* Returning on a new device: sign in first and their tracks come back. */}
        {hydrated && !hasTrack && signedOut && <Link href="/profile/" className="text-sm font-bold text-quest-lime underline-offset-4 hover:underline">I have an account</Link>}
      </div>

      <AnimatePresence mode="wait">
        {!lang ? (
          <motion.section key="lang" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="mt-8">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight lg:text-7xl lg:tracking-tighter">What do you want to learn?</h1>
            <p className="mt-2 text-white/60 lg:mt-4 lg:text-xl">One quest a day. You can switch or add languages any time.</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-4 lg:gap-6">
              {LANGUAGES.map((l, i) => (
                <motion.li key={l.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <button onClick={() => { setLanguage(l.id); haptic('tap'); }}
                    className="panel flex h-full w-full flex-col items-start gap-2 rounded-3xl p-4 text-left transition-transform hover:-translate-y-1 active:scale-[0.97] lg:gap-3 lg:rounded-[2rem] lg:p-7">
                    <span aria-hidden className="grid h-11 w-11 place-items-center rounded-2xl font-mono text-sm font-bold text-black" style={{ background: l.color, boxShadow: `0 8px 24px -8px ${l.color}` }}>{l.glyph}</span>
                    <span className="text-lg font-extrabold">{l.name}</span>
                    <span className="text-xs leading-snug text-white/60">{l.blurb}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        ) : (
          <motion.section key="level" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="mt-8">
            <button onClick={() => setLanguage(null)} className="text-sm text-white/60 underline-offset-4 hover:underline">← All languages</button>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight">
              Choose your <span style={{ color: lang.color }}>{lang.name}</span> level
            </h1>
            <ul className="mt-6 grid gap-3 lg:mt-10 lg:grid-cols-2 lg:gap-6">
              {LEVELS.map((lv, i) => {
                const roadmap = findRoadmap(lang.id, lv.id);
                const started = roadmap && enrollments[roadmap.id];
                return (
                  <motion.li key={lv.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <button disabled={!roadmap} onClick={() => roadmap && choose(roadmap.id)}
                      className="panel w-full rounded-3xl p-4 text-left transition-transform enabled:active:scale-[0.98] disabled:opacity-50">
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-lg font-extrabold">{lv.name}</span>
                        {roadmap
                          ? <span className="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black" style={{ background: lang.color }}>{started ? 'Continue' : `${roadmap.days.length} days`}</span>
                          : <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white/60">Coming soon</span>}
                      </span>
                      <span className="mt-1 block text-sm text-white/60">{roadmap ? roadmap.summary : lv.blurb}</span>
                      {roadmap && <span className="mt-2 block font-mono text-xs text-white/40">{roadmap.title} · {totalTasks(roadmap)} tasks · boss fight on day {roadmap.days.length}</span>}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
