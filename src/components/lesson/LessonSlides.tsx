'use client';
/**
 * The day's lesson, before the tasks: a few short slides you can read, hear and see.
 *
 *   read   the slide text (big and plain)
 *   hear   the speaker button reads it aloud with the device's own voice (free, works offline);
 *          "Read aloud" keeps doing it on every slide
 *   see    a picture that moves: code running line by line, variables as boxes, a list with
 *          its positions, an if/else fork, a loop going round, or a live web page
 */
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Slide, Visual } from '@/game/content/types';
import { useSettings } from '@/lib/settings';

// ─────────────────────── Speech ───────────────────────

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Turns slide text into something a voice reads well (code symbols out, pauses in). */
const speakable = (text: string) => text.replace(/[`*_#]/g, '').replace(/\(\)/g, '').replace(/==/g, ' equals equals ').replace(/!=/g, ' not equal ').replace(/\s+/g, ' ').trim();

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find(v => /en-IN/i.test(v.lang)) ?? voices.find(v => /en-GB/i.test(v.lang)) ?? voices.find(v => /^en/i.test(v.lang));
}

function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const stop = useCallback(() => { if (canSpeak()) window.speechSynthesis.cancel(); setSpeaking(false); }, []);
  const say = useCallback((text: string) => {
    if (!canSpeak()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(speakable(text));
    const v = pickVoice(); if (v) u.voice = v;
    u.rate = 0.95; u.pitch = 1.05;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }, []);
  useEffect(() => stop, [stop]);
  return { speaking, say, stop };
}

// ─────────────────────── Visuals ───────────────────────

const box = 'rounded-xl border-2 border-[#140b05] bg-[#fff3dc] px-3 py-1.5 font-mono text-sm font-bold text-[#2a1a0c] shadow-[0_3px_0_#140b05]';

function Boxes({ boxes }: { boxes: [string, string][] }) {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {boxes.map(([label, value], i) => (
        <motion.div key={label} initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.25 }} className="flex flex-col items-center gap-1">
          <span className="font-mono text-xs font-bold text-quest-gold">{label}</span>
          <motion.span key={value} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className={`${box} min-w-16 text-center`}>{value}</motion.span>
        </motion.div>
      ))}
    </div>
  );
}

/** Code running one line at a time. Plays by itself; Step / Again buttons for a closer look. */
function Trace({ code, steps }: { code: string; steps: NonNullable<Extract<Visual, { kind: 'trace' }>['steps']> }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const id = setTimeout(() => setI(n => n + 1), 1400);
    return () => clearTimeout(id);
  }, [i, playing, steps.length]);
  const s = steps[i];
  const out = steps.slice(0, i + 1).map(x => x.out).filter(Boolean).join('\n');
  return (
    <div className="grid gap-3">
      <pre className="code-block !p-0 overflow-x-auto">
        {code.split('\n').map((line, n) => (
          <div key={n} className={`flex px-3 py-0.5 transition-colors ${s.line === n + 1 ? 'bg-[var(--accent)]/25' : ''}`}>
            <span aria-hidden className={`mr-3 w-4 shrink-0 text-right ${s.line === n + 1 ? 'text-[var(--accent)]' : 'text-white/30'}`}>{s.line === n + 1 ? '▶' : n + 1}</span>
            <span className="whitespace-pre">{line || ' '}</span>
          </div>
        ))}
      </pre>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-black/30 p-2.5 ring-1 ring-white/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Variables</p>
          <div className="mt-1.5 flex min-h-8 flex-wrap gap-2">
            {(s.vars ?? []).length === 0 ? <span className="text-xs text-white/40">none yet</span> : (s.vars ?? []).map(([k, v]) => (
              <span key={k} className="flex items-center gap-1 font-mono text-xs"><span className="text-quest-gold">{k}</span><motion.span key={v} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="rounded-md bg-[#fff3dc] px-1.5 py-0.5 font-bold text-[#2a1a0c]">{v}</motion.span></span>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-black/50 p-2.5 ring-1 ring-white/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Output</p>
          <pre className="mt-1.5 min-h-8 whitespace-pre-wrap font-mono text-xs text-[#c8ff8a]">{out || ' '}</pre>
        </div>
      </div>
      {s.note && <p className="text-center text-sm text-white/80">{s.note}</p>}
      <div className="flex justify-center gap-2">
        <button onClick={() => { setPlaying(false); setI(n => Math.min(steps.length - 1, n + 1)); }} disabled={i >= steps.length - 1} className="rounded-xl bg-white/10 px-3 py-1.5 text-sm font-bold disabled:opacity-40">Step ›</button>
        <button onClick={() => { setI(0); setPlaying(true); }} className="rounded-xl bg-white/10 px-3 py-1.5 text-sm font-bold">↺ Again</button>
      </div>
    </div>
  );
}

function ListVisual({ name, items, highlight }: { name: string; items: string[]; highlight?: number }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-mono text-sm font-bold text-quest-gold">{name}</span>
      <div className="flex flex-wrap justify-center gap-1.5">
        {items.map((it, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.15 }} className="flex flex-col items-center gap-1">
            <motion.span animate={highlight === i ? { y: [0, -6, 0] } : {}} transition={{ repeat: Infinity, duration: 1.4, delay: 1 }}
              className={`${box} ${highlight === i ? '!bg-[var(--accent)] !text-[var(--accent-ink)]' : ''}`}>{it}</motion.span>
            <span className={`font-mono text-xs ${highlight === i ? 'font-bold text-[var(--accent)]' : 'text-white/50'}`}>[{i}]</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Branch({ test, yes, no, result }: { test: string; yes: string; no: string; result: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className={`${box} !bg-[#ffe08a]`}>{test} ?</span>
      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-sm font-bold text-white/80">it is <span className={result ? 'text-quest-lime' : 'text-red-300'}>{result ? 'True' : 'False'}</span></motion.span>
      <div className="grid w-full grid-cols-2 gap-3">
        {[{ label: 'True', body: yes, on: result }, { label: 'False', body: no, on: !result }].map((b, i) => (
          <motion.div key={b.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: b.on ? 1 : 0.35, y: 0, scale: b.on ? 1.04 : 1 }} transition={{ delay: 1 + i * 0.1 }}
            className={`rounded-xl p-2.5 ring-2 ${b.on ? 'bg-[var(--accent)]/15 ring-[var(--accent)]' : 'bg-black/20 ring-white/10'}`}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">If {b.label}</p>
            <p className="mt-1 font-mono text-sm">{b.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Loop({ counter, values, body }: { counter: string; values: string[]; body: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI(n => (n + 1) % (values.length + 1)), 1100); return () => clearInterval(id); }, [values.length]);
  const done = i === values.length;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <motion.div animate={{ rotate: done ? 0 : 360 }} transition={{ duration: 1.1, repeat: done ? 0 : Infinity, ease: 'linear' }} className="grid h-12 w-12 place-items-center rounded-full border-4 border-dashed border-[var(--accent)] text-xl">↻</motion.div>
        <span className="font-mono text-sm"><span className="text-quest-gold">{counter}</span> = <motion.span key={i} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={`${box} inline-block`}>{done ? 'done' : values[i]}</motion.span></span>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {values.map((v, n) => (
          <span key={n} className={`rounded-lg px-2 py-1 font-mono text-xs transition-all ${n < i ? 'bg-[var(--accent)]/25 text-white' : n === i ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]' : 'bg-white/5 text-white/40'}`}>{body.replaceAll(`{${counter}}`, v)}</span>
        ))}
      </div>
    </div>
  );
}

function Page({ html, css }: { html: string; css?: string }) {
  const doc = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:system-ui,sans-serif;margin:12px;color:#222;background:#fff}${css ?? ''}</style></head><body>${html}</body></html>`;
  return (
    <div className="overflow-hidden rounded-xl ring-2 ring-[#140b05]">
      <div className="flex items-center gap-1.5 bg-[#e9dcc0] px-2.5 py-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#d9452e]" /><i className="h-2.5 w-2.5 rounded-full bg-[#f2c230]" /><i className="h-2.5 w-2.5 rounded-full bg-[#58b84a]" /><span className="ml-2 text-[10px] font-bold text-[#3b2614]/70">Your page</span></div>
      <iframe title="Example page" sandbox="" srcDoc={doc} className="h-40 w-full bg-white" />
    </div>
  );
}

function VisualView({ v }: { v: Visual }) {
  switch (v.kind) {
    case 'boxes': return <Boxes boxes={v.boxes} />;
    case 'trace': return <Trace code={v.code} steps={v.steps} />;
    case 'list': return <ListVisual name={v.name} items={v.items} highlight={v.highlight} />;
    case 'branch': return <Branch test={v.test} yes={v.yes} no={v.no} result={v.result} />;
    case 'loop': return <Loop counter={v.counter} values={v.values} body={v.body} />;
    case 'page': return <Page html={v.html} css={v.css} />;
  }
}

// ─────────────────────── Slides ───────────────────────

export default function LessonSlides({ title, slides, onDone, doneLabel = 'Start the tasks' }: { title: string; slides: Slide[]; onDone: () => void; doneLabel?: string }) {
  const [i, setI] = useState(0);
  const autoRead = useSettings(s => s.autoRead);
  const setSettings = useSettings(s => s.set);
  const { speaking, say, stop } = useSpeech();
  const slide = slides[i];
  const last = i === slides.length - 1;
  const speech = canSpeak();
  const first = useRef(true);

  // "Read aloud" on: read each slide as it appears (not before the player has touched anything).
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (autoRead && speech) say(slide.say);
  }, [i, autoRead, speech, say, slide.say]);

  const go = (n: number) => { stop(); setI(n); };

  return (
    <section aria-label={`Lesson: ${title}`} className="panel rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-widest text-quest-gold">Lesson · {i + 1} of {slides.length}</p>
        {speech && (
          <label className="flex cursor-pointer select-none items-center gap-2 text-xs font-bold text-white/70">
            <input type="checkbox" checked={!!autoRead} onChange={e => { setSettings({ autoRead: e.target.checked }); if (e.target.checked) say(slide.say); else stop(); }} className="h-4 w-4 accent-[var(--accent)]" />
            Read aloud
          </label>
        )}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          <div className="mt-3 flex items-start gap-3">
            <p className="flex-1 text-lg leading-relaxed">{slide.say}</p>
            {speech && (
              <button onClick={() => (speaking ? stop() : say(slide.say))} aria-label={speaking ? 'Stop reading' : 'Read this aloud'}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#140b05] shadow-[0_3px_0_#140b05] ${speaking ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[#fff3dc] text-[#2a1a0c]'}`}>
                {speaking
                  ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
                  : <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
              </button>
            )}
          </div>
          {slide.code && !(slide.visual?.kind === 'trace') && <pre className="code-block mt-3 overflow-x-auto">{slide.code}</pre>}
          {slide.visual && <div className="mt-4 rounded-2xl bg-black/20 p-3 ring-1 ring-white/10"><VisualView v={slide.visual} /></div>}
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 flex items-center gap-3">
        <button onClick={() => go(i - 1)} disabled={i === 0} className="btn-quest btn-ghost !w-auto !px-4 disabled:opacity-40">Back</button>
        <div aria-hidden className="flex flex-1 justify-center gap-1.5">
          {slides.map((_, n) => <span key={n} className={`h-2 rounded-full transition-all ${n === i ? 'w-5 bg-[var(--accent)]' : 'w-2 bg-white/25'}`} />)}
        </div>
        {last
          ? <button autoFocus onClick={() => { stop(); onDone(); }} className="btn-quest !w-auto !px-5">{doneLabel}</button>
          : <button autoFocus onClick={() => go(i + 1)} className="btn-quest !w-auto !px-5">Next</button>}
      </div>
    </section>
  );
}
