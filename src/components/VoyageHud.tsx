'use client';
/**
 * Everything on screen during a voyage: where to walk, the coding question that unlocks the
 * boat, the steering pad, the pirate warning and question, and the "Land ho!" prompt.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Coin, Ship, Skull } from '@/components/icons';
import { useProgress } from '@/game/progressStore';
import { input, useVoyage, type CodeQuestion } from '@/game/voyage';
import { haptic } from '@/lib/haptics';
import { SeaCompass, SeaMinimap } from './SeaChart';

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

const TAUNTS = [
  'Arr! Answer me riddle, or ye walk the plank!',
  'Wrong! One step closer to the sharks…',
  'Har har! The sharks be licking their lips!',
  'SPLASH! We fished ye out, dripping wet. Again!',
];
const PLANK = 3; // wrong answers until the splash

/**
 * Caught by pirates: the screen shakes and goes red, the captain boards, and every wrong answer
 * walks you one step further along the plank. Only a right answer sets you free.
 */
function Boarded({ q, picked, misses, captor, stolen, fine, onPick, onNext }: {
  /** `fine`: coins actually taken for the last wrong answer (fewer than 5, or none, from a nearly empty purse). */
  q: CodeQuestion; picked: number | null; misses: number; captor: string | null; stolen: number; fine: number; onPick: (i: number) => void; onNext: () => void;
}) {
  const right = picked !== null && picked === q.answer;
  const wrong = picked !== null && !right;
  // Where the hero stands on the plank: one step per wrong answer, splash at the end.
  const step = Math.min(misses + (wrong ? 1 : 0), PLANK);
  const splashed = step >= PLANK && wrong;
  const said = right ? (misses === 0 ? 'Blimey! A true coder. Take yer treasure and go!' : 'Arr… fair and square. Off with ye!') : TAUNTS[Math.min(step, TAUNTS.length - 1)];
  // First the pirates leap aboard (in the 3D scene); the captain's question comes once they've seized the hero.
  const [landed, setLanded] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setLanded(true), 3600); return () => window.clearTimeout(id); }, []);
  return (
    <>
      {/* Red storm light over the whole sea while you're held. */}
      <motion.div aria-hidden className="pointer-events-none fixed inset-0 -z-10"
        initial={{ opacity: 0 }} animate={{ opacity: right ? 0.25 : [0.55, 0.85, 0.55] }} transition={{ duration: 1.6, repeat: right ? 0 : Infinity }}
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(120,10,8,0.85) 100%)' }} />
      {!landed && (
        <div className="pointer-events-none mb-auto mt-24 flex flex-col items-center gap-3">
          <motion.p role="status" className="font-game rounded-xl border-[3px] border-[#140b05] bg-[#b3261e] px-5 py-1.5 text-xl tracking-widest text-[#fff3dc] shadow-[0_5px_0_#140b05] sm:text-2xl"
            initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}>
            ☠ Pirates boarding! ☠
          </motion.p>
          {/* The first thing they do is raid your purse. */}
          <motion.p role="status" className="font-game flex items-center gap-2 rounded-xl border-[3px] border-[#140b05] bg-[#2a1d12] px-4 py-1.5 text-center text-base text-[#ffd23f] shadow-[0_4px_0_#140b05] sm:text-lg"
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.4 }}>
            <Coin /> {stolen > 0 ? `They grabbed ${stolen} ${stolen === 1 ? 'coin' : 'coins'} from your purse!` : 'Your purse is empty. The pirates scowl!'}
          </motion.p>
        </div>
      )}
      {landed && (
      <motion.div key={q.prompt + (q.code ?? '')} className="pointer-events-auto mb-1 mt-auto max-h-[calc(100dvh-5.5rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl sm:my-auto sm:max-h-[calc(100dvh-2.5rem)]" role="dialog" aria-label="Pirate question"
        initial={{ opacity: 0, scale: 1.25, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0, x: [0, -14, 12, -8, 6, 0] }}
        exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.55 }}>
        <div className="mb-2 flex justify-center">
          <motion.span initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 12, delay: 0.1 }}
            className="font-game rounded-xl border-[3px] border-[#140b05] bg-[#b3261e] px-5 py-1 text-xl sm:py-1.5 sm:text-2xl tracking-widest text-[#fff3dc] shadow-[0_5px_0_#140b05] sm:text-3xl">
            ☠ BOARDED! ☠
          </motion.span>
        </div>
        <div className={card}>
          <div className="flex items-start gap-3">
            <motion.div animate={{ rotate: right ? [0, -10, 10, 0] : [0, -4, 4, 0] }} transition={{ duration: 0.8, repeat: right ? 0 : Infinity, repeatDelay: 1.2 }} className="shrink-0"><span className="sm:hidden"><Pirate size={52} /></span><span className="hidden sm:block"><Pirate /></span></motion.div>
            <div className="min-w-0 flex-1">
              <p className="font-game text-xs uppercase tracking-widest text-[#8e2a1d] sm:text-sm">The captain of {captor ?? 'the pirates'}</p>
              {stolen > 0 && <p className="mt-0.5 text-xs font-bold text-[#8e2a1d]">Stole {stolen} {stolen === 1 ? 'coin' : 'coins'} from you. Win some back with a right answer!</p>}
              <p className="font-game mt-1 rounded-xl border-2 border-[#140b05] bg-[#fff6df] px-3 py-1.5 text-sm leading-snug text-[#2a1a0c] sm:py-2 sm:text-base">“{said}”</p>
            </div>
          </div>
          {/* The plank: the hero inches towards the sharks with every wrong answer. */}
          <div className="mt-3" aria-label={`Plank: step ${step} of ${PLANK}`}>
            <div className="relative flex h-10 items-end">
              {Array.from({ length: PLANK + 1 }, (_, i) => (
                <div key={i} className={`h-3 flex-1 border-2 border-[#140b05] ${i === PLANK ? 'invisible' : 'bg-[#8a5a2c]'} ${i ? '-ml-0.5' : ''}`} />
              ))}
              <motion.span className="absolute bottom-3 text-2xl" animate={{ left: `${(step / (PLANK + 1)) * 100 + 4}%`, y: splashed ? 26 : 0, rotate: splashed ? 90 : 0 }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }} aria-hidden>🧍</motion.span>
              <span className="absolute -bottom-1 right-1 text-2xl" aria-hidden>🦈</span>
            </div>
            <div className="h-3 rounded-b-lg bg-gradient-to-b from-[#2a9fd0] to-[#1673a8]" aria-hidden />
          </div>
          {q.from && <p className="ink-soft mt-2 text-xs font-bold uppercase tracking-wider">From your course: {q.from}</p>}
          <Question q={q} picked={picked} onPick={onPick} />
          {picked !== null && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <p className="min-w-0 flex-1 text-sm">
                <span className="font-game text-base">{right ? (misses === 0 ? 'Treasure! +15 coins. ' : 'Free at last! +10 coins. ') : fine > 0 ? `They grabbed ${fine} ${fine === 1 ? 'coin' : 'coins'}! ` : 'Your purse is empty, so they just laugh. '}</span>
                {q.explain}
              </p>
              <button onClick={onNext} className={`btn-quest ${right ? 'btn-tang' : 'btn-pink'} !w-auto shrink-0 !px-5 !text-sm`}>
                {right ? 'Sail on' : 'Face the next riddle'}
              </button>
            </motion.div>
          )}
          {picked === null && misses > 0 && <p className="ink-soft mt-2 text-center text-xs">No escape until you get one right. Read the code slowly, line by line.</p>}
        </div>
      </motion.div>
      )}
    </>
  );
}

/** Two crossed cutlasses: a pirate war. */
function Swords() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      {[1, -1].map(k => (
        <g key={k} transform={`translate(12 12) scale(${k} 1)`} stroke="#140b05" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M-8 -9 Q-1 -4 6 5 L4.6 6.4 Q-3 0 -8.6 -8.2 Z" fill="#e8e2d6" />
          <path d="M3 3.6 L7.6 8.2 M2.2 7.2 L7 2.4" stroke="#ffd23f" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/** Hold-to-steer button. */
function Pad({ label, children, on }: { label: string; children: React.ReactNode; on: (down: boolean) => void }) {
  return (
    <button aria-label={label} onContextMenu={e => e.preventDefault()}
      onPointerDown={e => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); on(true); }}
      onPointerUp={() => on(false)} onPointerCancel={() => on(false)}
      className="font-game grid h-[3.75rem] w-[3.75rem] select-none place-items-center rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#f6e8c8] to-[#d9b77a] text-3xl text-[#2a1a0c] shadow-[0_5px_0_#140b05] active:translate-y-1 active:shadow-[0_1px_0_#140b05] sm:h-16 sm:w-16">
      {children}
    </button>
  );
}

export default function VoyageHud({ heroName, islandName, onAshore }: Props) {
  const v = useVoyage();
  // The "how to steer" tip shows for a few seconds as you set sail, then gets out of the way.
  const [tip, setTip] = useState(false);
  const [lastPhase, setLastPhase] = useState(v.phase);
  if (lastPhase !== v.phase) { setLastPhase(v.phase); setTip(v.phase === 'sailing' && lastPhase === 'unlock'); }
  useEffect(() => { if (!tip) return; const id = window.setTimeout(() => setTip(false), 9000); return () => window.clearTimeout(id); }, [tip]);
  const addGold = useProgress(s => s.addGold);
  const takeGold = useProgress(s => s.takeGold);
  const [fine, setFine] = useState(0);

  // Keyboard steering while at sea (arrows or WASD), ignored while typing.
  useEffect(() => {
    if (v.phase !== 'sailing') { input.turn = 0; input.thrust = 0; return; }
    const keys = new Set<string>();
    const sync = () => {
      input.turn = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
      input.thrust = keys.has('up') ? 1 : keys.has('left') || keys.has('right') ? 0.55 : 0;
    };
    // By key position (e.code), not the letter typed: WASD keeps working with Caps Lock on or Shift held.
    const name = (code: string) => ({ ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up' } as Record<string, string>)[code];
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = name(e.code); if (!n) return; e.preventDefault(); keys.add(n); sync();
    };
    const up = (e: KeyboardEvent) => { const n = name(e.code); if (n) { keys.delete(n); sync(); } };
    // Switching away mid-turn never sends the key-up: let go of everything, or the ship circles on its own.
    const release = () => { keys.clear(); sync(); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', release);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', release); input.turn = 0; input.thrust = 0; };
  }, [v.phase]);

  const pick = (i: number) => {
    if (!v.question || v.picked !== null) return;
    v.choose(i);
    const right = i === v.question.answer;
    if (v.phase === 'caught') { if (right) addGold(v.misses === 0 ? 15 : 10); else setFine(takeGold(5)); }
    haptic(right ? 'success' : 'warning');
  };
  const right = v.question && v.picked === v.question.answer;
  // The pads held right now. Two thumbs at once (forward and a turn) combine; letting go of one keeps the other.
  const [held] = useState(() => new Map<string, { turn: number; thrust: number }>());
  const steer = (id: string, turn: number, thrust: number) => (down: boolean) => {
    if (down) held.set(id, { turn, thrust }); else held.delete(id);
    let t = 0, th = 0;
    held.forEach(p => { t += p.turn; th = Math.max(th, p.thrust); });
    input.turn = Math.max(-1, Math.min(1, t)); input.thrust = th;
  };
  useEffect(() => { if (v.phase !== 'sailing') held.clear(); }, [v.phase, held]);

  if (v.phase === 'idle') return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[55] flex flex-col items-center p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5">
      {/* Being chased: the edges of the screen throb red like a pounding heart. */}
      {v.phase === 'sailing' && v.chased && (
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 -z-10" animate={{ opacity: [0.25, 0.75, 0.25] }} transition={{ duration: 0.8, repeat: Infinity }}
          style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(179,38,30,0.85) 100%)' }} />
      )}
      <AnimatePresence mode="wait">
        {v.phase === 'toDock' && (
          <motion.div key="toDock" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`${card} mt-36 sm:mt-16 flex items-center gap-3 !py-3`}>
            <span className="hidden sm:block"><Ship size={34} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-game text-base leading-tight sm:text-lg">Walk {heroName} to the ship</p>
              <p className="ink-soft text-[13px] leading-snug sm:text-sm">Tap the ship at the dock{v.dest ? `, ready for ${islandName(v.dest)}` : ''}, and {heroName} will walk there.</p>
            </div>
            <button onClick={() => v.end()} className="btn-quest btn-ghost !w-auto shrink-0 !px-3 !py-2 !text-sm">Cancel</button>
          </motion.div>
        )}

        {v.phase === 'sailing' && (
          // Kept small and high: the sea ahead of the ship is the top half of the screen.
          <motion.div key="sailing" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-[6.6rem] flex w-full max-w-lg flex-col items-center gap-1.5 sm:mt-[5.25rem] lg:mt-0">
            <SeaCompass />
            {v.chased ? (
              <div className="flex items-center gap-2 rounded-2xl border-[3px] border-[#140b05] bg-[#b3261e] px-3 py-1 text-[#fff3dc] shadow-[0_4px_0_#140b05]">
                <Skull size={20} /><span className="font-game text-sm sm:text-base">Pirates are chasing you! Escape, or lead them to a rival cove!</span>
              </div>
            ) : v.war ? (
              // A pirate war in sight: the coves are rivals, and they fight any ship that sails into their waters.
              <motion.div role="status" key={v.war.home + v.war.raider} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                className="flex max-w-full items-center gap-2 rounded-2xl border-[3px] border-[#140b05] bg-[#2a1d12] px-3 py-1 text-[#ffd23f] shadow-[0_4px_0_#140b05]">
                <Swords /><span className="font-game text-sm sm:text-base">
                  {v.war.rescue ? `${v.war.home} is fighting the pirates who chased you! Get away!` : `Pirate war! ${v.war.home} and ${v.war.raider} are fighting.`}
                </span>
              </motion.div>
            ) : tip && (
              <div className="hud-chip !px-3 !py-1 text-center text-xs sm:text-sm">
                <span className="font-game">Tap the sea to sail there, or hold the arrows to steer.</span>
              </div>
            )}
          </motion.div>
        )}

        {v.phase === 'caught' && v.question && (
          <Boarded key="caught" q={v.question} picked={v.picked} misses={v.misses} captor={v.captor} stolen={v.stolen} fine={fine} onPick={pick} onNext={() => v.next()} />
        )}

        {v.phase === 'unlock' && v.question && (
          <motion.div key="unlock" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 30 }} className="my-auto w-full max-w-lg" role="dialog" aria-label="Unlock your ship">
            <div className={card}>
              <div className="flex items-center gap-3">
                <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl border-[3px] border-[#140b05] bg-[#e5c992]"><Ship size={48} /></span>
                <div>
                  <p className="font-game text-sm uppercase tracking-widest text-[#8e2a1d]">The ship is locked</p>
                  <p className="ink-soft text-sm">Answer this to untie the ropes.</p>
                </div>
              </div>
              {v.question.from && <p className="ink-soft mt-2 text-xs font-bold uppercase tracking-wider">From your course: {v.question.from}</p>}
              <Question q={v.question} picked={v.picked} onPick={pick} />
              {v.picked !== null && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <p className="min-w-0 flex-1 text-sm">
                    <span className="font-game text-base">
                      {right ? 'Ropes untied! ' : 'Not quite. '}
                    </span>
                    {v.question.explain}
                  </p>
                  <button onClick={() => v.next()} className="btn-quest btn-tang !w-auto shrink-0 !px-5 !text-sm">
                    {right ? 'Set sail' : 'Try another'}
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
              <p className="ink-soft mt-1 text-sm">Tie up the ship and go ashore?</p>
              <div className="mt-4 flex flex-col gap-2">
                <button onClick={() => { const id = v.landingAt!; v.end(); onAshore(id); haptic('success'); }} className="btn-quest btn-pink">Go ashore</button>
                <button onClick={() => v.keepSailing()} className="btn-quest btn-ghost !text-sm">Keep sailing</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(v.phase === 'sailing' || v.phase === 'landing') && (
        <div className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] sm:right-5 sm:top-5"><SeaMinimap /></div>
      )}

      {v.phase === 'sailing' && (
        // At the bottom, where the menu was (it slides away at sea): the steering pad, with
        // "Go back home" and auto-sail beside it on wider screens and just above it on phones.
        <div className="pointer-events-auto mt-auto flex w-full flex-wrap items-end justify-center gap-2 pb-[max(0px,env(safe-area-inset-bottom))] sm:gap-4">
          <button onClick={() => v.end()} className="btn-quest btn-ghost order-1 !w-auto !px-3 !py-1.5 !text-sm">Go back home</button>
          <div className="order-3 flex basis-full justify-center gap-3 sm:order-2 sm:basis-auto">
            <Pad label="Steer left" on={steer('left', -1, 0.55)}>◀</Pad>
            <Pad label="Sail forward" on={steer('up', 0, 1)}>▲</Pad>
            <Pad label="Steer right" on={steer('right', 1, 0.55)}>▶</Pad>
          </div>
          {v.dest && <button onClick={() => window.dispatchEvent(new CustomEvent('bb-autosail', { detail: v.dest }))} aria-label={`Auto-sail to ${islandName(v.dest)}`} className="btn-quest btn-pink order-2 !w-auto !px-3 !py-1.5 !text-sm sm:order-3"><Ship size={20} /> Auto-sail<span className="max-lg:hidden">&nbsp;to {islandName(v.dest)}</span></button>}
        </div>
      )}
    </div>
  );
}
