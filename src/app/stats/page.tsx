'use client';
/**
 * Progress dashboard: headline numbers, XP per day, the activity calendar, language
 * proficiency (spider chart) and achievements. Everything is drawn with plain SVG/HTML.
 *
 * Chart rules followed here: one measure per chart, one hue for magnitude, text in text
 * colours (never the series colour), a hover/focus readout on every mark, and a table
 * alternative for screen readers.
 */
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Page, TopBar } from '@/components/AppShell';
import Link from 'next/link';
import { TipOfDay, WeekStrip } from '@/components/Extras';
import { AchievementIcon } from '@/components/icons';
import { LANGUAGES } from '@/game/content/catalog';
import { addDays, effectiveStreak, levelProgress, localDayKey } from '@/game/engine';
import { ACHIEVEMENTS, useHydrated, useProgress } from '@/game/progressStore';

const SERIES = 'var(--accent)';                 // the one data hue: the player's accent
// One hue (the player's accent), faint → full = more.
const HEAT = ['rgba(255,243,220,0.07)', ...[30, 55, 78, 100].map(p => `color-mix(in srgb, var(--accent) ${p}%, #2a190e)`)];

const fmtDay = (key: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString(undefined, { timeZone: 'UTC', ...opts });

/** Proficiency 0–100 from XP earned in a language: fast at first, flattening towards mastery. */
const proficiency = (xp: number) => Math.round(100 * (1 - Math.exp(-xp / 600)));

const dayCount = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} className="panel rounded-2xl p-4 lg:rounded-3xl lg:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-white/50">{label}</p>
      <p className="mt-1 whitespace-nowrap font-mono text-3xl font-bold tabular-nums lg:mt-3 lg:text-4xl xl:text-5xl">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-white/50 lg:mt-2 lg:text-sm">{sub}</p>}
    </motion.div>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="panel flex flex-col rounded-3xl p-5 lg:rounded-[2rem] lg:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold lg:text-xl">{title}</h2>
        {note && <p aria-live="polite" className="font-mono text-xs text-white/60">{note}</p>}
      </div>
      {children}
    </section>
  );
}

// ─────────────────────── XP per day (bars) ───────────────────────

function XpBars({ days }: { days: { key: string; xp: number }[] }) {
  const reduced = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(50, ...days.map(d => d.xp));
  const total = days.reduce((n, d) => n + d.xp, 0);
  const note = hover === null ? `${total} XP in 14 days` : `${fmtDay(days[hover].key, { weekday: 'short', day: 'numeric', month: 'short' })} · ${days[hover].xp} XP`;
  return (
    <Card title="XP per day" note={note}>
      <div className="mt-4 flex h-36 items-end gap-[2px] border-b border-white/15 lg:h-auto lg:min-h-36 lg:flex-1" onMouseLeave={() => setHover(null)}>
        {days.map((d, i) => (
          <button key={d.key} aria-label={`${fmtDay(d.key, { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.xp} XP`}
            onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(i)}
            className="group flex h-full flex-1 items-end outline-none">
            <motion.span
              className="block w-full rounded-t-[4px] group-focus-visible:ring-2 group-focus-visible:ring-white"
              style={{ background: SERIES, opacity: hover === null || hover === i ? 1 : 0.45, minHeight: d.xp ? 3 : 0 }}
              initial={{ height: 0 }} animate={{ height: `${(d.xp / max) * 100}%` }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 20, delay: i * 0.025 }}
            />
          </button>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between font-mono text-[10px] text-white/40">
        <span>{fmtDay(days[0].key, { day: 'numeric', month: 'short' })}</span><span>Today</span>
      </div>
      <table className="sr-only">
        <caption>XP earned on each of the last 14 days</caption>
        <thead><tr><th>Day</th><th>XP</th></tr></thead>
        <tbody>{days.map(d => <tr key={d.key}><td>{d.key}</td><td>{d.xp}</td></tr>)}</tbody>
      </table>
    </Card>
  );
}

// ─────────────────────── Activity calendar (heatmap) ───────────────────────

function Calendar({ today, daily }: { today: string; daily: Record<string, { tasks: number; minutes: number; xp: number }> }) {
  const [hover, setHover] = useState<string | null>(null);
  // Five full weeks ending this week, Monday first.
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(today, -dow - 28);
  const cells = Array.from({ length: 35 }, (_, i) => addDays(start, i));
  const level = (k: string) => { const t = daily[k]?.tasks ?? 0; return t === 0 ? 0 : t < 2 ? 1 : t < 4 ? 2 : t < 7 ? 3 : 4; };
  const h = hover ? daily[hover] : null;
  const note = hover ? `${fmtDay(hover, { day: 'numeric', month: 'short' })} · ${h?.tasks ?? 0} task${h?.tasks === 1 ? '' : 's'} · ${h?.minutes ?? 0} min` : 'Last 5 weeks';
  return (
    <Card title="Activity" note={note}>
      <div aria-hidden className="mx-auto mt-4 grid w-full max-w-md grid-cols-7 gap-1.5 text-center font-mono text-[10px] text-white/40">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div role="grid" aria-label="Tasks completed per day, last 5 weeks" className="mx-auto mt-1.5 grid w-full max-w-md grid-cols-7 gap-1.5" onMouseLeave={() => setHover(null)}>
        {cells.map(k => {
          const future = k > today;
          return (
            <button key={k} disabled={future} aria-label={`${fmtDay(k, { weekday: 'long', day: 'numeric', month: 'long' })}: ${daily[k]?.tasks ?? 0} task${daily[k]?.tasks === 1 ? '' : 's'}`}
              onMouseEnter={() => setHover(k)} onFocus={() => setHover(k)} onBlur={() => setHover(null)} onClick={() => setHover(k)}
              className={`aspect-square rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white ${k === today ? 'ring-2 ring-white/70' : ''} ${future ? 'opacity-25' : ''}`}
              style={{ background: HEAT[future ? 0 : level(k)] }} />
          );
        })}
      </div>
      <div aria-hidden className="mx-auto mt-3 flex w-full max-w-md items-center justify-end gap-1.5 font-mono text-[10px] text-white/50">
        Less {HEAT.map(c => <span key={c} className="h-3 w-3 rounded" style={{ background: c }} />)} More
      </div>
    </Card>
  );
}

// ─────────────────────── Proficiency (spider chart) ───────────────────────

function Spider({ scores }: { scores: { name: string; score: number }[] }) {
  const reduced = useReducedMotion();
  const R = 92, C = 150, n = scores.length;
  const pt = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [C + Math.cos(a) * r, C + Math.sin(a) * r] as const;
  };
  const ring = (f: number) => scores.map((_, i) => pt(i, R * f).join(',')).join(' ');
  // A floor of 4% keeps an all-zero chart visible as a small shape rather than a dot.
  const shape = scores.map((s, i) => pt(i, R * Math.max(0.04, s.score / 100)).join(',')).join(' ');
  return (
    <Card title="Language proficiency" note="0–100">
      <svg viewBox="0 0 300 300" className="mx-auto mt-2 w-full max-w-[320px]" role="img" aria-label={`Spider chart of proficiency by language. ${scores.map(s => `${s.name} ${s.score}`).join(', ')}.`}>
        {[0.25, 0.5, 0.75, 1].map(f => <polygon key={f} points={ring(f)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />)}
        {scores.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />; })}
        <motion.polygon points={shape} fill={SERIES} fillOpacity="0.28" stroke={SERIES} strokeWidth="2" strokeLinejoin="round"
          initial={reduced ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} style={{ transformOrigin: '150px 150px' }} />
        {scores.map((s, i) => { const [x, y] = pt(i, R * Math.max(0.04, s.score / 100)); return <circle key={i} cx={x} cy={y} r="4" fill={SERIES} stroke="#1b1613" strokeWidth="2" />; })}
        {scores.map((s, i) => {
          const [x, y] = pt(i, R + 24);
          return (
            <text key={s.name} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="font-mono" fontSize="11" fontWeight="700">
              <tspan fill="rgba(255,255,255,0.85)">{s.name}</tspan>
              <tspan x={x} dy="13" fill="rgba(255,255,255,0.5)">{s.score}</tspan>
            </text>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>Proficiency score by language, out of 100</caption>
        <thead><tr><th>Language</th><th>Score</th></tr></thead>
        <tbody>{scores.map(s => <tr key={s.name}><td>{s.name}</td><td>{s.score}</td></tr>)}</tbody>
      </table>
    </Card>
  );
}

// ─────────────────────── Page ───────────────────────

export default function StatsPage() {
  const hydrated = useHydrated();
  const s = useProgress(useShallow(st => ({
    xp: st.xp, streak: st.streak, daily: st.daily, timeZone: st.timeZone, languageXp: st.languageXp,
    owned: st.ownedAchievements, counters: st.counters,
  })));

  if (!hydrated) return <Page><TopBar /><div className="h-96 animate-pulse rounded-3xl bg-white/5" /></Page>;

  const today = localDayKey(new Date(), s.timeZone);
  const last14 = Array.from({ length: 14 }, (_, i) => { const key = addDays(today, i - 13); return { key, xp: s.daily[key]?.xp ?? 0 }; });
  const minutesWeek = Array.from({ length: 7 }, (_, i) => s.daily[addDays(today, -i)]?.minutes ?? 0).reduce((a, b) => a + b, 0);
  const minutesAll = Object.values(s.daily).reduce((n, d) => n + d.minutes, 0);
  const lp = levelProgress(s.xp);
  const scores = LANGUAGES.map(l => ({ name: l.name === 'JavaScript' ? 'JS' : l.name, score: proficiency(s.languageXp[l.id] ?? 0) }));
  const fmtTime = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);

  return (
    <Page>
      <TopBar />
      <header>
        <p className="outlined hidden text-sm font-bold uppercase tracking-[0.2em] text-[#f6e8c8] lg:block">Journal</p>
        <h1 className="outlined text-3xl font-extrabold tracking-tight text-[#fffdf6] lg:mt-2 lg:text-6xl lg:tracking-tighter">Your progress<span className="hidden lg:inline" style={{ color: 'var(--accent)' }}>.</span></h1>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
        <Tile label="Streak" value={dayCount(effectiveStreak(s.streak, today))} sub={`Best: ${dayCount(s.streak.best)} · ${s.streak.freezes} freeze${s.streak.freezes === 1 ? '' : 's'}`} />
        <Tile label="Total XP" value={s.xp.toLocaleString()} sub={`Level ${lp.level} · ${lp.needed - lp.into} to next`} />
        <Tile label="Time coding" value={fmtTime(minutesWeek)} sub={`This week · ${fmtTime(minutesAll)} all time`} />
        <Tile label="Tasks done" value={String(s.counters.tasksCompleted)} sub={`${s.counters.bossesDefeated} boss${s.counters.bossesDefeated === 1 ? '' : 'es'} defeated`} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
        <Card title="This week"><WeekStrip /></Card>
        <section aria-label="Tip of the day" className="parchment p-6 lg:p-8"><span className="sticker">Tip of the day</span><TipOfDay /></section>
        <Link href="/library/" className="panel flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:brightness-110 lg:col-span-2 lg:p-6">
          <span aria-hidden className="text-4xl">📚</span>
          <span><b className="block text-lg text-[#fffdf6]">The Library</b><span className="text-sm text-white/70">Every coding idea explained simply, with examples in every language.</span></span>
        </Link>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2 lg:gap-6">
        <XpBars days={last14} />
        <Spider scores={scores} />
      </div>
      <Calendar today={today} daily={s.daily} />

      <Card title="Achievements" note={`${s.owned.length} of ${ACHIEVEMENTS.length}`}>
        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {ACHIEVEMENTS.map(a => {
            const have = s.owned.includes(a.id);
            return (
              <li key={a.id} className={`rounded-2xl p-3 ring-1 ${have ? 'bg-quest-gold/10 ring-quest-gold/40' : 'bg-white/5 ring-white/10'}`}>
                <p className={have ? '' : 'opacity-30 grayscale'} aria-hidden><AchievementIcon id={a.id} size={34} /></p>
                <p className={`mt-1 text-sm font-extrabold ${have ? '' : 'text-white/50'}`}>{a.title}<span className="sr-only">{have ? ' (unlocked)' : ' (locked)'}</span></p>
                <p className="text-xs leading-snug text-white/50">{a.description}</p>
              </li>
            );
          })}
        </ul>
      </Card>
    </Page>
  );
}
