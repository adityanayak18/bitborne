'use client';
/**
 * The guided tour for brand-new players: Byte shows one thing at a time.
 *
 *   walk  → tap the ground and watch your explorer walk
 *   look  → drag the map to look around
 *   quest → press the big red button to start the first quest
 *   shop  → (after the first task) spend the coins you earned
 *   sail  → one last tip about the boat, then the tour is done
 *
 * Players who already finished tasks before the tour existed start at the shop step.
 * The step lives in the device settings, so it survives reloads; "Skip" ends it for good.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { ByteFace } from '@/components/assistant/Assistant';
import { useHydrated, useProgress } from '@/game/progressStore';
import { live } from '@/game/voyage';
import { useSettings } from '@/lib/settings';
import { overlayClosed, overlayOpened } from '@/lib/ui';

export const TOUR = { walk: 0, look: 1, quest: 2, shop: 3, sail: 4, done: 99 } as const;
export type TourTarget = 'quest' | 'shop' | 'sail' | null;

/** The current step, after deciding where a player starts. Null while saved progress loads. */
export function useTourStep(): number | null {
  const hydrated = useHydrated();
  const tour = useSettings(s => s.tour);
  const tasks = useProgress(s => s.counters.tasksCompleted);
  if (!hydrated) return null;
  if (tour === -1) return tasks > 0 ? TOUR.shop : TOUR.walk;
  // Finished a task during the quest step: on to the shop.
  if (tour === TOUR.quest && tasks > 0) return TOUR.shop;
  return tour;
}

/** Which on-screen button the tour is pointing at right now. */
export function tourTarget(step: number | null): TourTarget {
  return step === TOUR.quest ? 'quest' : step === TOUR.shop ? 'shop' : step === TOUR.sail ? 'sail' : null;
}

export const setTourStep = (n: number) => useSettings.getState().set({ tour: n });

const TEXT: Record<number, (name: string) => { title: string; body: string }> = {
  [TOUR.walk]: name => ({ title: `Hi ${name}! I’m Byte.`, body: 'That’s you on the island. Tap the ground somewhere and watch yourself walk there.' }),
  [TOUR.look]: () => ({ title: 'Nice walking!', body: 'Now drag the map with your finger or mouse to look around the island.' }),
  [TOUR.quest]: () => ({ title: 'Time for your first quest', body: 'Press the big red button at the bottom. Each quest is a few small coding tasks.' }),
  [TOUR.shop]: () => ({ title: 'You earned coins!', body: 'Finishing tasks gives you coins. Press Shop to buy a hat, a sail or a pet.' }),
  [TOUR.sail]: () => ({ title: 'One last tip', body: 'Press the boat button (Set sail) to visit other islands. Each island teaches a different coding language. Have fun!' }),
};

export default function Tour({ name, hidden }: { name: string; hidden?: boolean }) {
  const step = useTourStep();

  // Walk step: done as soon as the explorer has moved a little.
  useEffect(() => {
    if (step !== TOUR.walk) return;
    const start = { x: live.hero.x, z: live.hero.z };
    let ready = false;
    const id = setInterval(() => {
      // The hero is placed a moment after the map loads: measure from where they first stand.
      if (!ready) { start.x = live.hero.x; start.z = live.hero.z; ready = live.hero.x !== 0 || live.hero.z !== 0; return; }
      if (Math.hypot(live.hero.x - start.x, live.hero.z - start.z) > 1.5) setTourStep(TOUR.look);
    }, 300);
    return () => clearInterval(id);
  }, [step]);

  // Look step: done after a real drag on the map.
  useEffect(() => {
    if (step !== TOUR.look) return;
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { if ((e.target as HTMLElement)?.tagName === 'CANVAS') down = { x: e.clientX, y: e.clientY }; };
    const onMove = (e: PointerEvent) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 60) { down = null; setTourStep(TOUR.quest); } };
    const onUp = () => { down = null; };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }, [step]);

  const text = step !== null ? TEXT[step]?.(name) : undefined;
  const last = step === TOUR.sail;
  const showing = !!text && !hidden;
  useEffect(() => { if (!showing) return; overlayOpened(); return overlayClosed; }, [showing]);
  return (
    <AnimatePresence>
      {text && !hidden && (
        <motion.aside key={step} role="status" aria-live="polite"
          initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="parchment pointer-events-auto relative flex w-full max-w-md items-start gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-black bg-quest-sun shadow-[2px_2px_0_0_#000] sm:h-12 sm:w-12 sm:rounded-2xl"><ByteFace size={28} blink /></span>
          <div className="min-w-0 flex-1">
            <p className="font-game text-base leading-tight sm:text-lg">{text.title}</p>
            <p className="ink-soft mt-0.5 text-[13px] leading-snug sm:text-sm">{text.body}</p>
            <div className="mt-2 flex items-center gap-3">
              {last
                ? <button onClick={() => setTourStep(TOUR.done)} className="btn-quest btn-tang !w-auto !px-4 !py-1.5 !text-sm">Got it!</button>
                : <span className="ink-soft text-xs font-bold uppercase tracking-widest">Step {(step ?? 0) + 1} of 5</span>}
              {!last && <button onClick={() => setTourStep(TOUR.done)} className="ink-soft ml-auto text-xs font-bold underline underline-offset-2 hover:opacity-80">Skip tour</button>}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
