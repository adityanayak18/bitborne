'use client';
/**
 * The two task formats that run real code: `code` (Python / JavaScript, graded on what it
 * prints) and `web` (HTML / CSS with a live preview, graded by DOM checks).
 */
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Language } from '@/game/engine';
import type { CodeContent, WebContent } from '@/game/content/types';
import { previewDoc, runCodeTests, runDomTests, warmUp, type TestOutcome } from '@/game/run';
import Confetti from '@/components/Confetti';
import type { EditorLanguage } from './CodeEditor';

const CodeEditor = dynamic(() => import('./CodeEditor'), {
  ssr: false,
  loading: () => <div className="h-[180px] animate-pulse rounded-[0.875rem] bg-black/40" />,
});

export interface CodeTaskProps {
  taskId: string;
  onSolved: () => void;
  /** A hint (or the solution) was revealed: costs XP. */
  onHint: () => void;
  /** Reports test results after each run, so a boss fight can show damage. */
  onResults?: (passed: number, total: number) => void;
}

// ─────────────────────── Drafts ───────────────────────

/** Keeps the learner's work-in-progress across reloads. Storage can be unavailable; the task still works. */
function useDraft(taskId: string, starter: string) {
  const key = `bb-draft:${taskId}`;
  const [code, setCode] = useState(starter);
  useEffect(() => {
    try { const saved = window.localStorage.getItem(key); if (saved != null) setCode(saved); } catch { /* private mode */ }
  }, [key]);
  const update = (v: string) => {
    setCode(v);
    try { window.localStorage.setItem(key, v); } catch { /* private mode */ }
  };
  const clear = () => { try { window.localStorage.removeItem(key); } catch { /* private mode */ } };
  return { code, update, reset: () => update(starter), clear };
}

// ─────────────────────── Shared pieces ───────────────────────

function Results({ outcomes }: { outcomes: TestOutcome[] }) {
  const firstFail = outcomes.findIndex(o => !o.passed);
  return (
    <ul aria-label="Test results" aria-live="polite" className="mt-3 grid gap-1.5">
      {outcomes.map((o, i) => (
        <li key={i} className={`rounded-xl px-3 py-2 text-sm ring-1 ${o.passed ? 'bg-quest-lime/10 ring-quest-lime/30' : o.skipped ? 'bg-white/5 text-white/40 ring-white/10' : 'bg-red-500/10 ring-red-400/30'}`}>
          <p className="flex items-center gap-2 font-bold">
            <span aria-hidden>{o.passed ? '✓' : o.skipped ? '–' : '✗'}</span>
            <span className="sr-only">{o.passed ? 'Passed:' : o.skipped ? 'Not run:' : 'Failed:'}</span>
            {o.label}
          </p>
          {!o.passed && !o.skipped && i === firstFail && (
            <div className="mt-1.5 grid gap-1 font-mono text-xs text-white/80">
              {o.error
                ? <p className="whitespace-pre-wrap text-red-200">{o.error}</p>
                : (<>
                  <p><span className="text-white/50">Got: </span><span className="whitespace-pre-wrap">{o.got || '(nothing)'}</span></p>
                  <p><span className="text-white/50">Expected: </span><span className="whitespace-pre-wrap">{o.expect}</span></p>
                </>)}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Hints({ hints, solution, onHint, onUseSolution }: { hints: string[]; solution: string; onHint: () => void; onUseSolution: () => void }) {
  const [shown, setShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const more = shown < hints.length;
  return (
    <div className="mt-4">
      {hints.slice(0, shown).map((h, i) => (
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mb-2 rounded-xl bg-quest-gold/10 px-3 py-2 text-sm text-amber-100 ring-1 ring-quest-gold/30">
          <span className="font-game mr-1 text-quest-gold">Hint {i + 1}:</span>{h}
        </motion.p>
      ))}
      {showSolution && (
        <div className="mb-2">
          <pre className="code-block">{solution}</pre>
          <button onClick={onUseSolution} className="mt-2 text-sm text-quest-tang underline-offset-4 hover:underline">Put this in the editor</button>
        </div>
      )}
      {more ? (
        <button onClick={() => { setShown(s => s + 1); onHint(); }} className="text-sm text-white/60 underline-offset-4 hover:underline">
          {shown === 0 ? 'Need a hint?' : 'Another hint'} <span className="text-white/40">(costs a little XP)</span>
        </button>
      ) : !showSolution && (
        <button onClick={() => { setShowSolution(true); onHint(); onHint(); }} className="text-sm text-white/60 underline-offset-4 hover:underline">
          Show me the solution <span className="text-white/40">(costs more XP)</span>
        </button>
      )}
    </div>
  );
}

function Solved({ onNext }: { onNext: () => void }) {
  return (
    <motion.div role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="panel pop-lime relative mt-4 rounded-2xl p-4">
      <Confetti count={34} />
      <p className="text-lg font-black text-quest-lime">All tests passed!</p>
      <button autoFocus onClick={onNext} className="btn-quest mt-3">Continue</button>
    </motion.div>
  );
}

// ─────────────────────── Python / JavaScript ───────────────────────

export function CodeView({ taskId, language, content, onSolved, onHint, onResults }: CodeTaskProps & { language: Language; content: CodeContent }) {
  const draft = useDraft(taskId, content.starter);
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null);
  const [running, setRunning] = useState(false);
  const [solved, setSolved] = useState(false);
  const [runtime, setRuntime] = useState<'loading' | 'ready' | 'failed'>(language === 'python' ? 'loading' : 'ready');

  // Start fetching the Python runtime while the learner reads the task.
  useEffect(() => {
    let alive = true;
    warmUp(language).then(() => alive && setRuntime('ready'), () => alive && setRuntime('failed'));
    return () => { alive = false; };
  }, [language]);

  const run = async () => {
    setRunning(true);
    const res = await runCodeTests(language, draft.code, content.tests);
    setRunning(false);
    setOutcomes(res);
    const passed = res.filter(o => o.passed).length;
    onResults?.(passed, res.length);
    if (passed === res.length) { setSolved(true); draft.clear(); }
    if (language === 'python') setRuntime('ready');
  };

  return (
    <div>
      <p className="text-lg font-bold leading-snug">{content.prompt}</p>
      <div className="mt-4">
        <CodeEditor value={draft.code} onChange={draft.update} language={language === 'python' ? 'python' : 'js'} label="Code editor" />
      </div>

      {runtime === 'loading' && <p role="status" className="mt-2 text-xs text-white/50">Getting Python ready… the first time takes a few seconds.</p>}
      {runtime === 'failed' && <p role="alert" className="mt-2 text-xs text-red-300">Python couldn’t load. Check your connection, then press Run to try again.</p>}

      {!solved && (
        <div className="mt-3 flex gap-2">
          <button onClick={() => { draft.reset(); setOutcomes(null); }} className="btn-quest btn-ghost !w-auto" aria-label="Reset code to the starting point">Reset</button>
          <button onClick={run} disabled={running} className="btn-quest btn-tang">{running ? 'Running…' : '▶ Run tests'}</button>
        </div>
      )}

      {outcomes && <Results outcomes={outcomes} />}
      {solved ? <Solved onNext={onSolved} /> : <Hints hints={content.hints} solution={content.solution} onHint={onHint} onUseSolution={() => draft.update(content.solution)} />}
    </div>
  );
}

// ─────────────────────── HTML / CSS ───────────────────────

export function WebView({ taskId, content, onSolved, onHint, onResults }: CodeTaskProps & { content: WebContent }) {
  const editing = content.edit;
  const draft = useDraft(taskId, editing === 'html' ? content.html : content.css);
  const html = editing === 'html' ? draft.code : content.html;
  const css = editing === 'css' ? draft.code : content.css;
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null);
  const [running, setRunning] = useState(false);
  const [solved, setSolved] = useState(false);

  // Debounce the preview so it doesn't reload on every keystroke.
  const [doc, setDoc] = useState(() => previewDoc(html, css));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDoc(previewDoc(html, css)), 250);
    return () => clearTimeout(timer.current);
  }, [html, css]);

  const fixedPane = useMemo(() => (editing === 'html' ? content.css : content.html), [editing, content]);

  const check = async () => {
    setRunning(true);
    const res = await runDomTests(html, css, content.tests);
    setRunning(false);
    setOutcomes(res);
    const passed = res.filter(o => o.passed).length;
    onResults?.(passed, res.length);
    if (passed === res.length) { setSolved(true); draft.clear(); }
  };

  return (
    <div>
      <p className="text-lg font-bold leading-snug">{content.prompt}</p>

      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/50">{editing === 'html' ? 'Your HTML' : 'Your CSS'}</p>
      <div className="mt-1.5">
        <CodeEditor value={draft.code} onChange={draft.update} language={editing as EditorLanguage} label={`${editing.toUpperCase()} editor`} minHeight="150px" />
      </div>

      {fixedPane.trim() && (
        <details className="mt-2 rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
          <summary className="cursor-pointer font-bold text-white/70">{editing === 'html' ? 'The page’s CSS' : 'The page’s HTML'} (read only)</summary>
          <pre className="code-block mt-2">{fixedPane}</pre>
        </details>
      )}

      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/50">Live preview</p>
      {/* sandbox="" → no scripts, no same-origin access: the preview can't touch the app. */}
      <iframe title="Live preview of your page" sandbox="" srcDoc={doc} className="mt-1.5 h-48 w-full rounded-[0.875rem] bg-white ring-1 ring-white/20" />

      {!solved && (
        <div className="mt-3 flex gap-2">
          <button onClick={() => { draft.reset(); setOutcomes(null); }} className="btn-quest btn-ghost !w-auto" aria-label="Reset code to the starting point">Reset</button>
          <button onClick={check} disabled={running} className="btn-quest btn-tang">{running ? 'Checking…' : '✓ Check my page'}</button>
        </div>
      )}

      {outcomes && <Results outcomes={outcomes} />}
      {solved ? <Solved onNext={onSolved} /> : <Hints hints={content.hints} solution={content.solution} onHint={onHint} onUseSolution={() => draft.update(content.solution)} />}
    </div>
  );
}
