'use client';
/**
 * The Library: every coding idea in the course, explained simply. Pick a language, browse the
 * shelves, open a topic to read the idea, how it works, a picture from everyday life, where
 * it's used, a complete example with what it prints (or a live page for HTML and CSS), and
 * the mistakes to watch for. Python, JavaScript, HTML and CSS examples open in the Workshop.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Page, TopBar } from '@/components/AppShell';
import { LANGUAGES, getRoadmap } from '@/game/content/catalog';
import type { Language } from '@/game/engine';
import { MISSING, SHELVES, topicsFor, TRY_KEY, WEB_SHELVES, WEB_TOPICS, type CodeLang, type Example, type Topic, type WebTopic } from '@/game/library';
import { loadExamples } from '@/game/library/load';
import { PICTURES } from '@/game/library/pictures';
import { useHydrated, useProgress } from '@/game/progressStore';

const CODE_LANGS: CodeLang[] = ['python', 'js', 'java', 'c', 'cpp'];
const isCode = (l: Language): l is CodeLang => (CODE_LANGS as string[]).includes(l);
/** The Workshop's name for each language that runs in the browser. */
const WORKSHOP: Partial<Record<Language, string>> = { python: 'python', js: 'javascript', html: 'html', css: 'html' };


type Entry = { id: string; title: string; idea: string; shelf: string };

/** Swaps /library/dog.svg for the picture itself: a sandboxed preview can't fetch files from the site. */
function withPictures(html: string) {
  return html.replace(/\/library\/[\w-]+\.svg/g, path => PICTURES[path] ? `data:image/svg+xml,${encodeURIComponent(PICTURES[path])}` : path);
}

function webPage(t: WebTopic) {
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:system-ui,sans-serif;margin:14px;color:#2a1a0e;background:#fffaf0}${t.css ?? ''}</style></head><body>${withPictures(t.html).replace(/^<!DOCTYPE html>\s*/i, '')}</body></html>`;
}

function Section({ title, children, tone = 'panel' }: { title: string; children: React.ReactNode; tone?: 'panel' | 'parchment' }) {
  return (
    <section className={`${tone} min-w-0 rounded-3xl p-5 lg:p-7`}>
      <h2 className={`text-xs font-extrabold uppercase tracking-[0.18em] ${tone === 'parchment' ? 'text-[#7a4a1e]' : 'text-[#f6c86a]'}`}>{title}</h2>
      <div className={`mt-2 min-w-0 space-y-2 leading-relaxed ${tone === 'parchment' ? 'text-[#3b2412]' : 'text-white/85'}`}>{children}</div>
    </section>
  );
}

function CodeBox({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between text-xs font-bold text-white/60">
        <span>{label}</span>
        <button className="rounded-lg px-2 py-1 hover:bg-white/10" onClick={() => { navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {}); }}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <pre className="code-block">{code}</pre>
    </div>
  );
}

function Reader({ lang, entry, topic, web, examples, onBack, onGo, list }: {
  lang: Language; entry: Entry; topic?: Topic; web?: WebTopic; examples: Record<string, Example> | null | 'error';
  onBack: () => void; onGo: (id: string) => void; list: Entry[];
}) {
  const router = useRouter();
  const t = topic ?? web!;
  const ex = topic && examples && examples !== 'error' ? examples[topic.id] : undefined;
  const loading = !!topic && examples === null;
  const missing = topic && isCode(lang) ? MISSING[lang]?.[topic.id] : undefined;
  const i = list.findIndex(e => e.id === entry.id);
  const prev = list[i - 1], next = list[i + 1];
  const workshop = ex?.node ? undefined : WORKSHOP[lang];
  const langName = LANGUAGES.find(l => l.id === lang)?.name ?? lang;

  const tryIt = () => {
    const code = web ? withPictures(web.css ? `${web.html}\n<style>\n${web.css}\n</style>` : web.html) : ex?.code;
    if (!code || !workshop) return;
    try { sessionStorage.setItem(TRY_KEY, JSON.stringify({ lang: workshop, code, stdin: ex?.stdin ?? '' })); } catch { /* private mode */ }
    router.push(`/compiler/?lang=${workshop}&try=1`);
  };

  return (
    <motion.article key={entry.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex min-w-0 flex-col gap-4 lg:gap-6">
      <button onClick={onBack} className="self-start rounded-xl px-2 py-1 text-sm font-bold text-[#f6e8c8] hover:bg-white/10">← All {langName} topics</button>
      <header>
        <p className="outlined text-xs font-bold uppercase tracking-[0.2em] text-[#f6e8c8]">{langName} · {entry.shelf}</p>
        <h1 className="outlined mt-1 text-3xl font-extrabold tracking-tight text-[#fffdf6] lg:text-5xl">{t.title}</h1>
      </header>

      <div className="parchment rounded-3xl p-5 text-lg font-bold leading-snug text-[#3b2412] lg:p-7 lg:text-xl">💡 {t.idea}</div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <Section title="How it works">{t.theory.map((p, k) => <p key={k}>{p}</p>)}</Section>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          <Section title="In plain words" tone="parchment"><p>{t.plain}</p></Section>
          <Section title="Where you use it"><ul className="list-disc space-y-1 pl-5">{t.uses.map((u, k) => <li key={k}>{u}</li>)}</ul></Section>
        </div>
      </div>

      <Section title={`Example in ${langName}`}>
        {web ? (
          <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-3">
              <CodeBox label="HTML" code={web.html} />
              {web.css && <CodeBox label="CSS" code={web.css} />}
            </div>
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold text-white/60">What it looks like</p>
              <iframe title={`${web.title}: live example`} sandbox="allow-scripts" srcDoc={webPage(web)} className="h-72 w-full rounded-2xl border-2 border-[#ffd6a0]/20 bg-[#fffaf0]" />
            </div>
          </div>
        ) : ex ? (
          <div className="flex min-w-0 flex-col gap-3">
            <CodeBox label={`Code (${langName})`} code={ex.code} />
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold text-white/60">{ex.varies ? 'One possible run (yours will be different: it’s random)' : 'What it prints'}</p>
              <pre className="code-block !bg-[#1d1309] !text-[#c8ff2e]">{ex.output}</pre>
            </div>
            {ex.note && <p className="text-sm text-white/70">📝 {ex.note}</p>}
            {ex.java && <p className="text-sm text-white/70">📝 Needs Java {ex.java} or newer.</p>}
          </div>
        ) : loading ? (
          <p className="text-white/70">Opening the example…</p>
        ) : (
          <p>{missing ?? (examples === 'error' ? 'The example couldn’t load. Check your connection and open the topic again.' : 'No example in this language yet.')}</p>
        )}
        {workshop && (web || ex) && (
          <button onClick={tryIt} className="btn-quest mt-3 !w-auto self-start">Try it in the Workshop</button>
        )}
        {!WORKSHOP[lang] && ex && <p className="mt-2 text-sm text-white/60">{langName} can’t run in the browser yet, so copy the code into any {langName} compiler to try it.</p>}
      </Section>

      <Section title="Watch out for"><ul className="list-disc space-y-1 pl-5">{t.mistakes.map((m, k) => <li key={k}>{m}</li>)}</ul></Section>

      <nav className="grid grid-cols-2 gap-3" aria-label="More topics">
        {prev ? <button onClick={() => onGo(prev.id)} className="panel rounded-2xl p-3 text-left text-sm hover:brightness-110"><span className="text-white/50">← Before</span><br /><b>{prev.title}</b></button> : <span />}
        {next ? <button onClick={() => onGo(next.id)} className="panel rounded-2xl p-3 text-right text-sm hover:brightness-110"><span className="text-white/50">Next →</span><br /><b>{next.title}</b></button> : <span />}
      </nav>
    </motion.article>
  );
}

export default function LibraryPage() {
  const hydrated = useHydrated();
  const active = useProgress(s => s.activeRoadmapId);
  const [lang, setLang] = useState<Language>('python');
  /** False until the language is picked from the address or the player's course, so the wrong shelves never flash. */
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [examples, setExamples] = useState<{ lang: Language; set: Record<string, Example> | 'error' } | null>(null);

  // Fetch this language's examples (about 40 KB) only once someone opens the Library in it.
  useEffect(() => {
    if (!ready || !isCode(lang)) return;
    let live = true;
    loadExamples(lang).then(set => { if (live) setExamples({ lang, set }); }, () => { if (live) setExamples({ lang, set: 'error' }); });
    return () => { live = false; };
  }, [ready, lang, open]);

  // Start on the player's own language (?lang= in the address wins), and the topic in the #hash.
  useEffect(() => {
    if (!hydrated) return;
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    const own = getRoadmap(active)?.language;
    const pick = LANGUAGES.find(l => l.id === fromUrl)?.id ?? own ?? 'python';
    setLang(pick);
    setReady(true);
    setOpen(window.location.hash.slice(1) || null);
    const onHash = () => setOpen(window.location.hash.slice(1) || null);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [hydrated, active]);

  const entries: Entry[] = useMemo(() => {
    if (isCode(lang)) return topicsFor(lang).map(t => ({ id: t.id, title: t.title, idea: t.idea, shelf: SHELVES.find(s => s.id === t.shelf)!.title }));
    return WEB_TOPICS.filter(t => t.lang === lang).map(t => ({ id: t.id, title: t.title, idea: t.idea, shelf: t.shelf ?? (lang === 'html' ? 'HTML' : 'CSS') }));
  }, [lang]);

  const go = (id: string | null) => {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    url.hash = id ?? '';
    window.history.pushState(null, '', url);
    setOpen(id);
    window.scrollTo({ top: 0 });
  };
  const switchLang = (l: Language) => {
    setLang(l); setOpen(null);
    const url = new URL(window.location.href); url.searchParams.set('lang', l); url.hash = '';
    window.history.replaceState(null, '', url);
  };

  const entry = open ? entries.find(e => e.id === open) : undefined;
  const q = query.trim().toLowerCase();
  const shown = q ? entries.filter(e => `${e.title} ${e.idea}`.toLowerCase().includes(q)) : entries;
  const shelves = [...new Set(shown.map(e => e.shelf))];

  return (
    <Page>
      <TopBar />
      {entry ? (
        <Reader lang={lang} entry={entry} list={entries} onBack={() => go(null)} onGo={go}
          examples={examples?.lang === lang ? examples.set : null}
          topic={isCode(lang) ? topicsFor(lang).find(t => t.id === entry.id) : undefined}
          web={!isCode(lang) ? WEB_TOPICS.find(t => t.id === entry.id) : undefined} />
      ) : (
        <>
          <header>
            <p className="outlined text-sm font-bold uppercase tracking-[0.2em] text-[#f6e8c8]">The village library</p>
            <h1 className="outlined text-3xl font-extrabold tracking-tight text-[#fffdf6] lg:mt-2 lg:text-6xl lg:tracking-tighter">Library<span style={{ color: 'var(--accent)' }}>.</span></h1>
            <p className="outlined mt-2 max-w-2xl text-[#f6e8c8]">Every coding idea, explained simply: how it works, where you use it, and a complete example you can read and run.</p>
          </header>

          <div role="tablist" aria-label="Language" className="flex flex-wrap gap-2">
            {LANGUAGES.map(l => (
              <button key={l.id} role="tab" aria-selected={lang === l.id} onClick={() => switchLang(l.id)}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition ${lang === l.id ? 'border-[#140b05] bg-[#fff3dc] text-[#2a190e] shadow-[0_3px_0_#140b05]' : 'border-white/10 bg-[#2a190e]/80 text-[#f6e8c8] hover:bg-[#3a2414]'}`}>
                <span className="grid h-6 w-6 place-items-center rounded-lg text-[10px] font-black text-[#140b05]" style={{ background: l.color }}>{l.glyph}</span>
                {l.name}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="sr-only">Search the library</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search: loops, functions, flexbox…"
              className="w-full rounded-2xl border-2 border-[#140b05] bg-[#fff3dc] px-4 py-3 font-bold text-[#2a190e] placeholder:text-[#8a6a4a] focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/40" />
          </label>

          <AnimatePresence mode="popLayout">
            {ready && shelves.map(shelf => {
              const blurb = (isCode(lang) ? SHELVES : WEB_SHELVES[lang as 'html' | 'css'] ?? []).find(s => s.title === shelf)?.blurb;
              return (
                <motion.section key={`${lang}-${shelf}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h2 className="outlined text-xl font-extrabold text-[#fffdf6] lg:text-2xl">{shelf}</h2>
                  {blurb && !q && <p className="outlined text-sm text-[#f6e8c8]/90">{blurb}</p>}
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {shown.filter(e => e.shelf === shelf).map(e => (
                      <li key={e.id}>
                        <button onClick={() => go(e.id)} className="panel group h-full w-full rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:brightness-110">
                          <span className="flex items-start gap-3">
                            <span aria-hidden className="mt-0.5 h-10 w-2.5 shrink-0 rounded-sm" style={{ background: LANGUAGES.find(l => l.id === lang)?.color }} />
                            <span>
                              <b className="block text-[#fffdf6]">{e.title}</b>
                              <span className="mt-1 block text-sm leading-snug text-white/65">{e.idea}</span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </motion.section>
              );
            })}
          </AnimatePresence>
          {ready && !shown.length && <p className="panel rounded-2xl p-5 text-white/80">Nothing on the shelves matches “{query}”. Try a simpler word, like loop or list.</p>}
        </>
      )}
    </Page>
  );
}
