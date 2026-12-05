'use client';
/**
 * Compiler: a free-practice playground. Pick a language from the menu at the top right,
 * write code, press Run (or Ctrl/Cmd + Enter) and the output appears beside the editor.
 * Everything runs inside Bitborne (see src/game/run/playground.ts). Code is kept per
 * language on this device, so switching languages never loses work.
 */
import { AnimatePresence, motion } from 'motion/react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Page } from '@/components/AppShell';
import { htmlPreviewDoc, PLAY_LANGUAGES, playLanguage, runProgram, warmLanguage, type PlayLang, type PlayLanguage, type PlayResult } from '@/game/run/playground';
import { TRY_KEY } from '@/game/library/try';

const CodeEditor = dynamic(() => import('@/components/lesson/CodeEditor'), {
  ssr: false,
  loading: () => <div className="h-full min-h-[300px] animate-pulse rounded-2xl bg-white/5" />,
});

const LANG_KEY = 'bitborne-compiler-lang';
const codeKey = (id: PlayLang) => `bitborne-code:${id}`;
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};

// ─────────────────────── Language menu ───────────────────────

function LangChip({ lang, size = 28 }: { lang: PlayLanguage; size?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-lg border-2 border-black font-mono font-black text-black"
      style={{ width: size, height: size, fontSize: size * 0.36, background: lang.color }}>{lang.glyph}</span>
  );
}

function LanguageMenu({ value, onChange }: { value: PlayLanguage; onChange: (id: PlayLang) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', close); window.addEventListener('keydown', close);
    return () => { window.removeEventListener('mousedown', close); window.removeEventListener('keydown', close); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={`Language: ${value.name}. Change language`}
        className="flex h-12 items-center gap-2.5 rounded-2xl border-2 border-white/15 bg-ink px-3 pr-4 font-bold transition-colors hover:border-white/30">
        <LangChip lang={value} />
        <span className="min-w-[5.5rem] text-left">{value.name}</span>
        <motion.svg aria-hidden animate={{ rotate: open ? 180 : 0 }} viewBox="0 0 24 24" className="h-4 w-4 text-white/60" fill="none" stroke="currentColor" strokeWidth="3"><path d="m6 9 6 6 6-6" /></motion.svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul role="listbox" aria-label="Languages" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.14 }}
            className="panel absolute right-0 top-14 z-50 w-[min(20rem,calc(100vw-2rem))] origin-top-right rounded-3xl p-2">
            {PLAY_LANGUAGES.map(l => (
              <li key={l.id}>
                <button role="option" aria-selected={l.id === value.id} onClick={() => { onChange(l.id); setOpen(false); }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${l.id === value.id ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                  <LangChip lang={l} size={30} />
                  <span className="flex-1 font-bold">{l.name}</span>
                  {!l.ready
                    ? <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white/60">Soon</span>
                    : l.id === value.id && <span aria-hidden style={{ color: 'var(--accent)' }}>✓</span>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────── Output ───────────────────────

type RunState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'running' } | { phase: 'done'; result: PlayResult };

function OutputPanel({ lang, state, onClear }: { lang: PlayLanguage; state: RunState; onClear: () => void }) {
  const r = state.phase === 'done' ? state.result : null;
  return (
    <section aria-label="Output" className="panel flex min-h-[220px] flex-1 flex-col overflow-hidden rounded-3xl">
      <header className="flex items-center justify-between border-b-2 border-white/10 px-5 py-3">
        <h2 className="font-extrabold">Output</h2>
        <div className="flex items-center gap-3 text-xs">
          {r && <span className={`font-mono font-bold ${r.error ? 'text-quest-ember' : ''}`} style={r.error ? undefined : { color: 'var(--accent)' }}>{r.error ? '✕ error' : '✓ success'} · {r.ms} ms</span>}
          {r && <button onClick={onClear} className="text-white/50 underline-offset-4 hover:text-white hover:underline">Clear</button>}
        </div>
      </header>
      <div role="log" aria-live="polite" className="relative flex-1 overflow-auto px-5 py-4 font-mono text-[0.9rem] leading-relaxed">
        {state.phase === 'idle' && (
          <p className="text-white/40">Press <kbd className="rounded-md border border-white/20 px-1.5 py-0.5 text-white/70">Run</kbd> or <kbd className="rounded-md border border-white/20 px-1.5 py-0.5 text-white/70">Ctrl</kbd> + <kbd className="rounded-md border border-white/20 px-1.5 py-0.5 text-white/70">Enter</kbd> to see what your {lang.name} program prints.</p>
        )}
        {(state.phase === 'loading' || state.phase === 'running') && (
          <p className="flex items-center gap-3 text-white/60">
            <span className="flex gap-1">{[0, 1, 2].map(i => <motion.span key={i} className="h-2 w-2 rounded-full" style={{ background: 'var(--accent)' }} animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }} />)}</span>
            {state.phase === 'loading' ? `Starting ${lang.name}… (only slow the first time)` : 'Running…'}
          </p>
        )}
        {r && (
          <motion.div key={r.ms + r.stdout.length} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {r.stdout && <pre className="whitespace-pre-wrap break-words text-cream">{r.stdout}</pre>}
            {!r.stdout && !r.error && <p className="text-white/40">(The program finished without printing anything.)</p>}
            {r.error && <pre className="mt-2 whitespace-pre-wrap break-words rounded-2xl bg-quest-ember/10 px-4 py-3 text-red-200 ring-1 ring-quest-ember/40">{r.error}</pre>}
          </motion.div>
        )}
      </div>
    </section>
  );
}

/** HTML: a live page in a sandboxed frame, with the page's console messages underneath. */
function PreviewPanel({ code, version }: { code: string; version: number }) {
  const [logs, setLogs] = useState<{ kind: string; text: string }[]>([]);
  const nonce = useMemo(() => `${version}-${Math.random().toString(36).slice(2)}`, [version]);
  useEffect(() => {
    setLogs([]);
    const onMsg = (e: MessageEvent) => { if (e.data?.bb === nonce) setLogs(l => [...l.slice(-49), { kind: e.data.kind, text: e.data.text }]); };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [nonce]);
  return (
    <section aria-label="Preview" className="panel flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-3xl">
      <header className="flex items-center gap-2 border-b-2 border-white/10 px-5 py-3">
        <span aria-hidden className="flex gap-1.5">{['#ff4d2e', '#ffd23f', '#c8ff2e'].map(c => <i key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />)}</span>
        <h2 className="ml-2 font-extrabold">Preview</h2>
      </header>
      <iframe key={nonce} title="Your page" sandbox="allow-scripts allow-modals" srcDoc={htmlPreviewDoc(code, nonce)} className="min-h-0 w-full flex-1 bg-white" />
      <div aria-label="Console" className="max-h-32 overflow-auto border-t-2 border-white/10 px-5 py-2 font-mono text-xs">
        {logs.length === 0 ? <p className="text-white/35">Console is empty. console.log() shows up here.</p>
          : logs.map((l, i) => <p key={i} className={l.kind === 'error' ? 'text-red-300' : l.kind === 'warn' ? 'text-quest-sun' : 'text-white/80'}>{l.text}</p>)}
      </div>
    </section>
  );
}

function ComingSoon({ lang }: { lang: PlayLanguage }) {
  return (
    <section className="panel pop-sun flex flex-1 flex-col items-start justify-center gap-3 rounded-3xl p-7">
      <span className="sticker">Coming soon</span>
      <h2 className="text-2xl font-extrabold">{lang.name} is almost here</h2>
      <p className="max-w-md text-white/65">{lang.name} needs a full compiler, so it will run on Bitborne’s own compile server. That’s the next thing being built. You can already write and save {lang.name} code here; Run switches on when the server is live.</p>
    </section>
  );
}

// ─────────────────────── Page ───────────────────────

export default function CompilerPage() {
  const [langId, setLangId] = useState<PlayLang>('python');
  const lang = playLanguage(langId);
  const [code, setCode] = useState(lang.starter);
  // The starter programs ask for a name, so the Input box starts with one (an empty box would crash input()).
  const [stdin, setStdin] = useState('Captain');
  const [state, setState] = useState<RunState>({ phase: 'idle' });
  const [previewVersion, setPreviewVersion] = useState(0);
  const [previewCode, setPreviewCode] = useState('');
  const [mobileTab, setMobileTab] = useState<'code' | 'output'>('code');
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  /** A Library example that hasn't been edited yet: not saved over the player's own code. */
  const untouched = useRef<string | null>(null);

  // Restore the last language and its code (?lang= in the address wins).
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    const id = playLanguage(fromUrl ?? store.get(LANG_KEY)).id;
    setLangId(id);
    // Opened from the Library's "Try it": show that example (the player's own code stays saved
    // until they edit the example).
    let tried: { lang: string; code: string; stdin?: string } | null = null;
    if (new URLSearchParams(window.location.search).has('try')) {
      // Removed a moment later, not now: React's development mode runs this effect twice.
      try { tried = JSON.parse(sessionStorage.getItem(TRY_KEY) ?? 'null'); setTimeout(() => sessionStorage.removeItem(TRY_KEY), 0); } catch { tried = null; }
    }
    const saved = tried?.lang === id ? tried.code : store.get(codeKey(id)) ?? playLanguage(id).starter;
    if (tried?.lang === id) { untouched.current = tried.code; if (tried.stdin) setStdin(tried.stdin); }
    setCode(saved);
    if (id === 'html') { setPreviewCode(saved); setPreviewVersion(v => v + 1); }
    setMounted(true);
  }, []);

  // Save as you type.
  useEffect(() => { if (mounted && code !== untouched.current) store.set(codeKey(langId), code); }, [code, langId, mounted]);
  // Start downloading the runtime as soon as a language is picked.
  const warmed = useRef(new Set<PlayLang>());
  useEffect(() => { if (lang.ready) warmLanguage(lang.id).then(() => warmed.current.add(lang.id), () => {}); }, [lang]);

  const switchLanguage = (id: PlayLang) => {
    if (id === langId) return;
    if (code !== untouched.current) store.set(codeKey(langId), code);
    untouched.current = null;
    store.set(LANG_KEY, id);
    const next = store.get(codeKey(id)) ?? playLanguage(id).starter;
    setLangId(id); setCode(next); setState({ phase: 'idle' });
    if (id === 'html') { setPreviewCode(next); setPreviewVersion(v => v + 1); }
    const url = new URL(window.location.href); url.searchParams.set('lang', id); window.history.replaceState(null, '', url);
  };

  const busy = state.phase === 'loading' || state.phase === 'running';
  const run = useCallback(async () => {
    if (!lang.ready || busy) return;
    setMobileTab('output');
    if (lang.preview) { setPreviewCode(code); setPreviewVersion(v => v + 1); return; }
    setState({ phase: warmed.current.has(lang.id) ? 'running' : 'loading' });
    try {
      const result = await runProgram(lang.id, code, stdin);
      warmed.current.add(lang.id);
      // Running out of typed input is the most common beginner surprise: say what to do.
      if (result.error && /nothing left to read|EOF/i.test(result.error) && !stdin.trim())
        result.error = 'Your program asked for input, but the Input box below is empty. Type a line there (one line for each input()) and press Run again.';
      setState({ phase: 'done', result });
    } catch (e) {
      setState({ phase: 'done', result: { stdout: '', error: e instanceof Error ? e.message : String(e), ms: 0 } });
    }
  }, [lang, code, stdin, busy]);

  const reset = () => { setCode(lang.starter); store.del(codeKey(lang.id)); setState({ phase: 'idle' }); };
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* no clipboard */ } };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
    a.download = lang.file; a.click(); URL.revokeObjectURL(a.href);
  };

  const toolBtn = 'rounded-xl px-2 py-1.5 text-[13px] font-bold sm:px-3 sm:text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white';

  return (
    <Page wide className="lg:h-dvh lg:!pt-8 lg:!pb-32">
      {/* Header: title, language menu and Run, like an online compiler. */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="outlined text-xs font-bold uppercase tracking-[0.2em] text-[#f6e8c8]">The Workshop · free practice</p>
          <h1 className="display outlined mt-1 text-[#fffdf6]">Compiler<span style={{ color: 'var(--accent)' }}>.</span></h1>
        </div>
        <div className="flex items-center gap-3">
          <LanguageMenu value={lang} onChange={switchLanguage} />
          <motion.button whileTap={{ scale: 0.95 }} onClick={run} disabled={!lang.ready || busy} aria-keyshortcuts="Control+Enter"
            className="btn-quest !h-12 !w-auto !px-6">
            {busy ? <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block">◌</motion.span> : <span aria-hidden>▶</span>}
            Run
          </motion.button>
        </div>
      </header>

      {/* Phones: switch between the editor and the output. */}
      <div role="tablist" aria-label="View" className="grid grid-cols-2 gap-1 rounded-2xl bg-white/5 p-1 lg:hidden">
        {(['code', 'output'] as const).map(t => (
          <button key={t} role="tab" aria-selected={mobileTab === t} onClick={() => setMobileTab(t)}
            className={`rounded-xl py-2 text-sm font-bold capitalize ${mobileTab === t ? 'bg-ink text-white ring-1 ring-white/15' : 'text-white/55'}`}>{t === 'code' ? 'Code' : lang.preview ? 'Preview' : 'Output'}</button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Editor */}
        <section aria-label="Editor" className={`panel min-h-0 flex-col overflow-hidden rounded-3xl ${mobileTab === 'code' ? 'flex' : 'hidden lg:flex'}`}>
          <header className="flex items-center justify-between gap-2 border-b-2 border-white/10 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2 truncate rounded-xl bg-black/40 px-2.5 py-1.5 font-mono text-[13px] sm:px-3 sm:text-sm">
              <i aria-hidden className="h-2 w-2 rounded-full" style={{ background: lang.color }} />{lang.file}
            </span>
            <span className="flex shrink-0 items-center sm:gap-1">
              <button onClick={copy} className={toolBtn}>{copied ? 'Copied ✓' : 'Copy'}</button>
              <button onClick={download} className={toolBtn}>Download</button>
              <button onClick={reset} className={toolBtn}>Reset</button>
            </span>
          </header>
          <div className="min-h-0 flex-1 p-2">
            <AnimatePresence mode="wait">
              <motion.div key={lang.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="h-[58vh] lg:h-full">
                {mounted && <CodeEditor value={code} onChange={setCode} language={lang.editor} label={`${lang.name} code`} height="100%" onRun={run} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Output, input, preview */}
        <div className={`min-h-0 flex-col gap-5 ${mobileTab === 'output' ? 'flex' : 'hidden lg:flex'}`}>
          {!lang.ready ? <ComingSoon lang={lang} />
            : lang.preview ? <PreviewPanel code={previewCode || code} version={previewVersion} />
            : <OutputPanel lang={lang} state={state} onClear={() => setState({ phase: 'idle' })} />}
          {lang.ready && lang.stdin && (
            <section aria-label="Input" className="panel flex flex-col overflow-hidden rounded-3xl">
              <header className="flex items-center justify-between border-b-2 border-white/10 px-5 py-3">
                <h2 className="font-extrabold">Input <span className="text-sm font-normal text-white/45">(stdin)</span></h2>
                <span className="text-xs text-white/45">One line per {lang.id === 'python' ? 'input()' : lang.id === 'lua' ? 'io.read()' : 'prompt()'}</span>
              </header>
              <textarea value={stdin} onChange={e => setStdin(e.target.value)} rows={4} spellCheck={false} placeholder="Type the input your program reads…"
                className="w-full resize-none bg-transparent px-5 py-3 font-mono text-sm outline-none placeholder:text-white/30" />
            </section>
          )}
        </div>
      </div>
    </Page>
  );
}
