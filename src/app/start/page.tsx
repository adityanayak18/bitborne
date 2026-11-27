'use client';
/**
 * Onboarding and track switcher, on the real archipelago: tap the island you want to start on,
 * then choose a level on a parchment scroll. "I'm new to coding" picks the gentlest start
 * (Python Beginner, which opens with drag-and-drop block coding) so a child with zero
 * knowledge can begin with one tap.
 */
import { AnimatePresence, motion } from 'motion/react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Hut, Ship } from '@/components/icons';
import type { VillageFocus, VillageTown } from '@/components/three/VillageScene';
import { findRoadmap, LANGUAGES, LEVELS, totalTasks } from '@/game/content/catalog';
import type { Language } from '@/game/engine';
import { useHydrated, useProgress } from '@/game/progressStore';
import { useVillageTowns } from '@/game/village';
import { haptic } from '@/lib/haptics';
import { useAuth } from '@/lib/auth';

const VillageScene = dynamic(() => import('@/components/three/VillageScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center bg-[#1e8fc4]"><p className="font-game outlined animate-pulse text-2xl text-[#fffdf6]">Raising the islands…</p></div>,
});

const LEVEL_NOTE: Record<string, string> = {
  beginner: 'Start here if you are new. Drag-and-drop blocks first, then real code.',
  intermediate: 'You know the basics and want more.',
  advanced: 'Bigger programs and smarter structures.',
  master: 'Tough challenges for experts.',
};

export default function StartPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const towns = useVillageTowns();
  const enroll = useProgress(s => s.enroll);
  const setIsland = useProgress(s => s.setIsland);
  const enrollments = useProgress(s => s.enrollments);
  const hasTrack = useProgress(s => !!s.activeRoadmapId);
  const signedOut = useAuth(s => s.status === 'signedOut');
  const [picked, setPicked] = useState<VillageTown | null>(null);
  const [focus, setFocus] = useState<VillageFocus>({ kind: 'world' });

  const choose = (lang: string, roadmapId: string) => {
    enroll(roadmapId);
    setIsland(lang);
    haptic('success');
    router.push('/');
  };
  const pickForMe = () => {
    const r = findRoadmap('python', 'beginner');
    if (r) choose('python', r.id);
  };
  const open = (t: VillageTown) => { setPicked(t); setFocus({ kind: 'town', townId: t.id }); haptic('tap'); };
  const lang = picked ? LANGUAGES.find(l => l.id === picked.id) : null;

  return (
    <div className="fixed inset-0">
      <VillageScene className="absolute inset-0" towns={towns} focus={focus} selected={null}
        onHouse={t => open(t)} onTown={open} onWorkshop={() => {}} />

      <div className="pointer-events-none absolute inset-0 z-[60] flex flex-col p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div className="pointer-events-auto parchment max-w-md px-5 py-4">
            <p className="font-game text-sm uppercase tracking-widest text-[#8e2a1d]">Welcome, adventurer</p>
            <h1 className="mt-1 text-3xl leading-tight sm:text-4xl">Choose your first island</h1>
            <p className="ink-soft mt-1 text-sm">Every island teaches a different coding language. Tap one on the map, or let us pick.</p>
          </div>
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            {hydrated && hasTrack && <button onClick={() => router.push('/')} className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm"><Hut size={20} /> Back</button>}
            {hydrated && !hasTrack && signedOut && <Link href="/profile/" className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm">I have an account</Link>}
          </div>
        </header>

        <div className="mt-auto flex flex-col items-center gap-3">
          <AnimatePresence mode="wait">
            {picked && lang ? (
              <motion.section key={picked.id} role="dialog" aria-label={`${picked.name} levels`}
                initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30 }}
                className="parchment pointer-events-auto relative w-full max-w-lg p-5 pt-7">
                <span className="ribbon absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">{picked.name}</span>
                <button onClick={() => { setPicked(null); setFocus({ kind: 'world' }); }} aria-label="Back to all islands"
                  className="font-game absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border-2 border-[#3b2614] bg-[#e5c992] text-[#3b2614]">✕</button>
                <p className="ink-soft text-center text-sm">{lang.blurb}</p>
                <ul className="mt-4 grid gap-2">
                  {LEVELS.map((lv, i) => {
                    const roadmap = findRoadmap(lang.id as Language, lv.id);
                    const started = roadmap && enrollments[roadmap.id];
                    return (
                      <motion.li key={lv.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                        <button disabled={!roadmap} onClick={() => roadmap && choose(lang.id, roadmap.id)}
                          className="flex w-full items-center gap-3 rounded-xl border-2 border-[#3b2614]/30 bg-white/40 px-4 py-3 text-left transition hover:border-[#3b2614]/60 hover:bg-white/60 disabled:opacity-50">
                          <span className="min-w-0 flex-1">
                            <span className="font-game flex flex-wrap items-center gap-x-2 gap-y-1 text-xl">
                              {lv.name}
                              {lv.id === 'beginner' && <span className="sticker whitespace-nowrap !text-[10px]">New? Start here</span>}
                            </span>
                            <span className="ink-soft block text-xs">{roadmap ? `${LEVEL_NOTE[lv.id]} · ${totalTasks(roadmap)} quests` : 'Coming soon'}</span>
                          </span>
                          <span className="font-game shrink-0 rounded-lg border-2 border-[#140b05] px-2.5 py-1 text-sm text-[#140b05]" style={{ background: lang.color }}>{started ? 'Continue' : 'Start'}</span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.section>
            ) : (
              <motion.div key="choices" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="pointer-events-auto flex w-full max-w-2xl flex-col items-center gap-3">
                <button onClick={pickForMe} className="btn-quest btn-pink !w-auto !px-8 !py-4 !text-lg"><Ship size={30} /> I’m new to coding — pick for me</button>
                {/* The islands as big buttons too, for small screens and anyone who prefers a list. */}
                <div className="flex flex-wrap justify-center gap-2">
                  {towns.map(t => (
                    <button key={t.id} onClick={() => open(t)}
                      className="font-game flex items-center gap-2 rounded-xl border-2 border-[#140b05] bg-gradient-to-b from-[#f6e8c8] to-[#e2c48f] px-3 py-1.5 text-sm text-[#2a1a0c] shadow-[0_3px_0_#140b05] transition hover:-translate-y-0.5">
                      <span className="h-3 w-3 rounded-full border border-[#140b05]" style={{ background: t.color }} />{t.name}
                    </button>
                  ))}
                </div>
                <Link href="/profile/#class" className="hud-chip font-game !px-4 text-sm underline-offset-4 hover:underline">Joining a school class? Enter your class code</Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
