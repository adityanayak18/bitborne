'use client';
/**
 * The three task formats that are graded on the device with no code execution:
 * multiple choice, block coding and spot-the-bug. Each calls onMiss() for a wrong
 * answer and onSolved() once the learner has read the explanation and moved on.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { blocksToCode, gradeBlocks, gradeQuiz, gradeSpot, shuffled } from '@/game/content/grade';
import Confetti from '@/components/Confetti';
import type { BlocksStep, QuizStep, SpotStep, Step } from '@/game/content/types';

export interface StepProps<S extends Step = Step> { step: S; seed: string; onSolved: () => void; onMiss: () => void }

/** Shakes its children each time `nonce` changes (a wrong answer). */
function Shake({ nonce, children }: { nonce: number; children: React.ReactNode }) {
  return <div key={nonce} className={nonce ? 'shake' : undefined}>{children}</div>;
}

function Verdict({ ok, text, onNext }: { ok: boolean; text?: string; onNext?: () => void }) {
  return (
    <motion.div
      role="status" initial={{ opacity: 0, y: 10, rotate: ok ? -1.5 : 0 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      className={`panel relative mt-4 rounded-2xl p-4 ${ok ? 'pop-lime' : 'pop-ember'}`}
    >
      {ok && <Confetti />}
      <p className={`text-lg font-black ${ok ? 'text-quest-lime' : 'text-quest-ember'}`}>{ok ? 'Correct!' : 'Not quite. Try again.'}</p>
      {text && <p className="mt-1 text-sm leading-relaxed text-white/80">{text}</p>}
      {ok && onNext && <button autoFocus onClick={onNext} className="btn-quest mt-3">Continue</button>}
    </motion.div>
  );
}

// ─────────────────────── Quiz ───────────────────────

export function QuizView({ step, onSolved, onMiss }: StepProps<QuizStep>) {
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [misses, setMisses] = useState(0);

  const check = () => {
    if (picked === null) return;
    if (gradeQuiz(step, picked)) { setSolved(true); return; }
    setWrong(w => [...w, picked]); setPicked(null); setMisses(m => m + 1); onMiss();
  };

  return (
    <div>
      <p className="text-lg font-bold leading-snug">{step.prompt}</p>
      {step.code && <pre className="code-block mt-3">{step.code}</pre>}
      <Shake nonce={misses}>
        <div role="radiogroup" aria-label="Answers" className="mt-4 grid gap-2.5">
          {step.options.map((opt, i) => {
            const isWrong = wrong.includes(i);
            const isRight = solved && i === step.answer;
            return (
              <button
                key={i} role="radio" aria-checked={picked === i} disabled={solved || isWrong} onClick={() => setPicked(i)}
                className={`rounded-2xl px-4 py-3 text-left font-mono text-sm ring-1 transition-colors disabled:cursor-default
                  ${isRight ? 'bg-quest-lime/15 ring-quest-lime' : isWrong ? 'bg-red-500/10 text-white/40 line-through ring-red-400/30'
                    : picked === i ? 'bg-quest-tang/15 ring-quest-tang' : 'bg-white/5 ring-white/10 hover:bg-white/10'}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </Shake>
      {solved ? <Verdict ok text={step.explain} onNext={onSolved} />
        : (<>
          {misses > 0 && picked === null && <Verdict ok={false} />}
          <button onClick={check} disabled={picked === null} className="btn-quest btn-tang mt-4">Check</button>
        </>)}
    </div>
  );
}

// ─────────────────────── Blocks ───────────────────────

export function BlocksView({ step, seed, onSolved, onMiss }: StepProps<BlocksStep>) {
  // Tiles are tracked by position in the shuffled bank, so duplicate tiles stay distinct.
  const bank = useMemo(() => shuffled(step.tiles, seed), [step.tiles, seed]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [misses, setMisses] = useState(0);
  const answer = placed.map(i => bank[i]);
  const line = step.mode === 'line';

  const check = () => {
    if (gradeBlocks(step, answer)) { setSolved(true); return; }
    setMisses(m => m + 1); onMiss();
  };

  return (
    <div>
      <p className="text-lg font-bold leading-snug">{step.prompt}</p>

      <Shake nonce={misses}>
        <div
          aria-label="Your program" aria-live="polite"
          className={`mt-4 flex min-h-[72px] rounded-2xl bg-black/40 p-3 ring-1 ring-white/10 ${line ? 'flex-col items-start gap-1.5' : 'flex-wrap items-center gap-2'}`}
        >
          {placed.length === 0 && <span className="m-auto text-sm text-white/40">Tap the blocks below to build your code</span>}
          <AnimatePresence initial={false}>
            {placed.map((bi, pos) => (
              <motion.button
                key={bi} layout initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }}
                disabled={solved} onClick={() => setPlaced(p => p.filter((_, i) => i !== pos))}
                aria-label={`Remove ${bank[bi].trim()}`} className="tile"
              >
                {bank[bi]}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </Shake>

      <div aria-label="Blocks" className={`mt-3 flex gap-2 ${line ? 'flex-col items-start' : 'flex-wrap'}`}>
        {bank.map((tile, i) => {
          const used = placed.includes(i);
          return (
            <button
              key={i} disabled={used || solved} onClick={() => setPlaced(p => [...p, i])}
              className={`tile ${used ? 'pointer-events-none opacity-20' : ''}`}
            >
              {line ? tile.trimStart() : tile}
            </button>
          );
        })}
      </div>

      {solved ? (<>
        <pre className="code-block mt-4">{blocksToCode(step, step.solution)}</pre>
        <Verdict ok text={step.explain} onNext={onSolved} />
      </>) : (<>
        {misses > 0 && <Verdict ok={false} text={line ? 'Check the order, and whether every block belongs.' : 'Check the order of the pieces.'} />}
        <div className="mt-4 flex gap-2">
          <button onClick={() => setPlaced([])} disabled={!placed.length} className="btn-quest btn-ghost !w-auto">Clear</button>
          <button onClick={check} disabled={!placed.length} className="btn-quest btn-tang">Check</button>
        </div>
      </>)}
    </div>
  );
}

// ─────────────────────── Spot the bug ───────────────────────

export function SpotView({ step, onSolved, onMiss }: StepProps<SpotStep>) {
  const lines = step.code.split('\n');
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [misses, setMisses] = useState(0);

  const check = () => {
    if (picked === null) return;
    if (gradeSpot(step, picked)) { setSolved(true); return; }
    setWrong(w => [...w, picked]); setPicked(null); setMisses(m => m + 1); onMiss();
  };

  return (
    <div>
      <p className="text-lg font-bold leading-snug">{step.prompt}</p>
      <Shake nonce={misses}>
        <div role="radiogroup" aria-label="Lines of code" className="code-block mt-4 !p-1.5">
          {lines.map((text, i) => {
            const n = i + 1;
            const blank = !text.trim();
            const isBug = solved && n === step.bugLine;
            return (
              <button
                key={n} role="radio" aria-checked={picked === n} aria-label={`Line ${n}: ${text.trim() || 'blank'}`}
                disabled={solved || blank || wrong.includes(n)} onClick={() => setPicked(n)}
                className={`flex w-full gap-3 rounded-lg px-2 py-1 text-left
                  ${isBug ? 'bg-quest-lime/20 ring-1 ring-quest-lime' : wrong.includes(n) ? 'opacity-40'
                    : picked === n ? 'bg-quest-ember/25 ring-1 ring-quest-ember' : blank ? '' : 'hover:bg-white/10'}`}
              >
                <span aria-hidden className="w-5 shrink-0 select-none text-right text-white/30">{n}</span>
                <span className="whitespace-pre">{text || ' '}</span>
              </button>
            );
          })}
        </div>
      </Shake>
      {solved ? <Verdict ok text={step.explain} onNext={onSolved} />
        : (<>
          {misses > 0 && picked === null && <Verdict ok={false} text="That line is fine. Look again." />}
          <button onClick={check} disabled={picked === null} className="btn-quest btn-ember mt-4">This line is the bug</button>
        </>)}
    </div>
  );
}

export function StepView(props: StepProps) {
  const { step } = props;
  if (step.type === 'quiz') return <QuizView {...props} step={step} />;
  if (step.type === 'blocks') return <BlocksView {...props} step={step} />;
  return <SpotView {...props} step={step} />;
}
