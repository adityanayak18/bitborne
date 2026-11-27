'use client';
/**
 * Everything on screen during a voyage: where to walk, the coding question that unlocks the
 * boat, the steering pad, the pirate warning and question, and the "Land ho!" prompt.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Ship, Skull } from '@/components/icons';
import { useProgress } from '@/game/progressStore';
import { input, useVoyage, type CodeQuestion } from '@/game/voyage';
import { haptic } from '@/lib/haptics';

interface Props {
  heroName: string;
  islandName: (id: string | null) => string;
  onAshore: (id: string) => void;
}

const card = 'parchment pointer-events-auto relative w-full max-w-lg p-5';

function Pirate({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="56" r="34" fill="#f2c79a" stroke="#2a1a0c" strokeWidth="4" />
      <path d="M50 74 q-22 4 -26 -10 q14 6 26 4 q12 2 26 -4 q-4 14 -26 10z" fill="#3a2414" stroke="#2a1a0c" strokeWidth="3" />
      <path d="M14 48 q4 -34 36 -34 q32 0 36 34 z" fill="#1d1a18" stroke="#140b05" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="50" cy="30" r="6" fill="#f4efe4" />
      <circle cx="38" cy="56" r="5" fill="#2a1a0c" />
      <ellipse cx="62" cy="56" rx="9" ry="8" fill="#2a1a0c" /><path d="M18 46 L71 52" stroke="#2a1a0c" strokeWidth="3" />
      <path d="M40 68 q10 -5 20 0" fill="none" stroke="#2a1a0c" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

function Question({ q, picked, onPick }: { q: CodeQuestion; picked: number | null; onPick: (i: number) => void }) {
  return (
    <>
      <p className="font-game mt-2 text-xl leading-snug">{q.prompt}</p>
      {q.code && <pre className="mt-2 overflow-x-auto rounded-xl border-2 border-[#140b05] bg-[#2a1d12] p-3 font-mono text-sm leading-relaxed text-[#fbe9c6]">{q.code}</pre>}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {q.options.map((o, i) => {
          const state = picked === null ? '' : i === q.answer ? 'ring-4 ring-[#5bbf4a]' : i === picked ? 'ring-4 ring-[#e0483a] opacity-80' : 'opacity-50';
          return (
            <button key={i} onClick={() => onPick(i)} disabled={picked !== null}
              className={`min-h-12 rounded-xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#fff6df] to-[#e8cf9c] px-3 py-2 font-mono text-base text-[#2a1a0c] shadow-[0_4px_0_#140b05] transition active:translate-y-1 ${state}`}>
              {o}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Hold-to-steer button. */
function Pad({ label, children, on }: { label: string; children: React.ReactNode; on: (down: boolean) => void }) {
  return (
    <button aria-label={label} onContextMenu={e => e.preventDefault()}
      onPointerDown={e => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); on(true); }}
      onPointerUp={() => on(false)} onPointerCancel={() => on(false)}
      className="font-game grid h-16 w-16 select-none place-items-center rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#f6e8c8] to-[#d9b77a] text-3xl text-[#2a1a0c] shadow-[0_5px_0_#140b05] active:translate-y-1 active:shadow-[0_1px_0_#140b05] sm:h-[4.5rem] sm:w-[4.5rem]">
      {children}
    </button>
  );
}

export default function VoyageHud({ heroName, islandName, onAshore }: Props) {
  const v = useVoyage();
  const addGold = useProgress(s => s.addGold);
  const takeGold = useProgress(s => s.takeGold);

  // Keyboard steering while at sea (arrows or WASD), ignored while typing.
  useEffect(() => {
    if (v.phase !== 'sailing') { input.turn = 0; input.thrust = 0; return; }
    const keys = new Set<string>();
    const sync = () => {
      input.turn = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
      input.thrust = keys.has('up') ? 1 : keys.has('left') || keys.has('right') ? 0.55 : 0;
    };
    const name = (k: string) => ({ ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up' } as Record<string, string>)[k];
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea,[contenteditable]')) return;
      const n = name(e.key); if (!n) return; e.preventDefault(); keys.add(n); sync();
    };
    const up = (e: KeyboardEvent) => { const n = name(e.key); if (n) { keys.delete(n); sync(); } };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); input.turn = 0; input.thrust = 0; };
  }, [v.phase]);

  const pick = (i: number) => {
    if (!v.question || v.picked !== null) return;
    v.choose(i);
    const right = i === v.question.answer;
    if (v.phase === 'caught') { if (right) addGold(10); else takeGold(5); }
    haptic(right ? 'success' : 'warning');
  };
  const right = v.question && v.picked === v.question.answer;
  const steer = (turn: number, thrust: number) => (down: boolean) => { input.turn = down ? turn : 0; input.thrust = down ? thrust : 0; };

  if (v.phase === 'idle') return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[55] flex flex-col items-center p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5">
      <AnimatePresence mode="wait">
        {v.phase === 'toDock' && (
          <motion.div key="toDock" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`${card} mt-36 sm:mt-16 flex items-center gap-3 !py-3`}>
            <span className="hidden sm:block"><Ship size={34} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-game text-base leading-tight sm:text-lg">Walk {heroName} to the boat</p>
              <p className="ink-soft text-[13px] leading-snug sm:text-sm">Tap the boat at the dock{v.dest ? `, ready for ${islandName(v.dest)}` : ''}, and {heroName} will walk there.</p>
            </div>
            <button onClick={() => v.end()} className="btn-quest btn-ghost !w-auto shrink-0 !px-3 !py-2 !text-sm">Cancel</button>
          </motion.div>
        )}

        {v.phase === 'sailing' && (
          <motion.div key="sailing" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-36 sm:mt-16 flex w-full max-w-lg flex-col items-center gap-2">
            {v.chased ? (
              <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border-[3px] border-[#140b05] bg-[#b3261e] px-4 py-2 text-[#fff3dc] shadow-[0_4px_0_#140b05]">
                <Skull size={24} /><span className="font-game text-lg">Pirates are chasing you! Sail away fast!</span>
              </div>
            ) : (
              <div className="hud-chip pointer-events-auto !px-4 text-center text-sm">
                <span className="font-game">Tap the sea to sail there, or hold the arrows to steer.</span>
              </div>
            )}
            <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
              {v.dest && <button onClick={() => window.dispatchEvent(new CustomEvent('bb-autosail', { detail: v.dest }))} className="btn-quest btn-pink !w-auto !px-4 !py-2 !text-sm"><Ship size={22} /> Auto-sail to {islandName(v.dest)}</button>}
              <button onClick={() => v.end()} className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm">Go back home</button>
            </div>
          </motion.div>
        )}

        {(v.phase === 'unlock' || v.phase === 'caught') && v.question && (
          <motion.div key={`q-${v.phase}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 30 }} className="my-auto w-full max-w-lg" role="dialog" aria-label={v.phase === 'unlock' ? 'Unlock your boat' : 'Pirate question'}>
            <div className={card}>
              <div className="flex items-center gap-3">
                {v.phase === 'caught' ? <Pirate /> : <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl border-[3px] border-[#140b05] bg-[#e5c992]"><Ship size={48} /></span>}
                <div>
                  <p className="font-game text-sm uppercase tracking-widest text-[#8e2a1d]">{v.phase === 'unlock' ? 'The boat is locked' : 'Pirates caught you!'}</p>
                  <p className="ink-soft text-sm">{v.phase === 'unlock' ? 'Answer this to untie the ropes.' : 'Answer right to win 10 coins. Get it wrong and they take 5.'}</p>
                </div>
              </div>
              <Question q={v.question} picked={v.picked} onPick={pick} />
              {v.picked !== null && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <p className="min-w-0 flex-1 text-sm">
                    <span className="font-game text-base">
                      {v.phase === 'unlock' ? (right ? 'Ropes untied! ' : 'Not quite. ') : right ? 'Arr, you know your code. +10 coins. ' : 'They grabbed 5 coins! '}
                    </span>
                    {v.question.explain}
                  </p>
                  <button onClick={() => v.next()} className="btn-quest btn-tang !w-auto shrink-0 !px-5 !text-sm">
                    {v.phase === 'unlock' ? (right ? 'Set sail' : 'Try another') : 'Sail on'}
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {v.phase === 'landing' && v.landingAt && (
          <motion.div key="landing" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="my-auto w-full max-w-sm">
            <div className={`${card} pt-8 text-center`}>
              <span className="ribbon absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">Land ho!</span>
              <h2 className="text-3xl leading-tight">{islandName(v.landingAt)}</h2>
              <p className="ink-soft mt-1 text-sm">Tie up the boat and go ashore?</p>
              <div className="mt-4 flex flex-col gap-2">
                <button onClick={() => { const id = v.landingAt!; v.end(); onAshore(id); haptic('success'); }} className="btn-quest btn-pink">Go ashore</button>
                <button onClick={() => v.keepSailing()} className="btn-quest btn-ghost !text-sm">Keep sailing</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {v.phase === 'sailing' && (
        <div className="pointer-events-auto mt-auto mb-24 flex items-end gap-3 sm:mb-28">
          <Pad label="Steer left" on={steer(-1, 0.55)}>◀</Pad>
          <Pad label="Sail forward" on={steer(0, 1)}>▲</Pad>
          <Pad label="Steer right" on={steer(1, 0.55)}>▶</Pad>
        </div>
      )}
    </div>
  );
}
