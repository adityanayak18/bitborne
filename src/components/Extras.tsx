'use client';
/** Small widgets shared by the Progress page: the last 7 days and the tip of the day. */
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { addDays, localDayKey } from '@/game/engine';
import { useHydrated, useProgress } from '@/game/progressStore';

/** The last 7 days: a bar per day sized by tasks done, today highlighted. */
export function WeekStrip() {
  const daily = useProgress(st => st.daily);
  const tz = useProgress(st => st.timeZone);
  const hydrated = useHydrated();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!hydrated || !now) return <div className="mt-5 h-28 animate-pulse rounded-2xl bg-white/5" />;
  const today = localDayKey(now, tz);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const max = Math.max(1, ...days.map(d => daily[d]?.tasks ?? 0));
  return (
    <div className="mt-5 grid grid-cols-7 gap-2 lg:gap-3">
      {days.map((d, i) => {
        const n = daily[d]?.tasks ?? 0;
        const label = new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
        return (
          <div key={d} className="flex flex-col items-center gap-2" title={`${label}: ${n} task${n === 1 ? '' : 's'}`}>
            <div className="flex h-20 w-full items-end overflow-hidden rounded-xl bg-white/5 lg:h-24">
              <motion.div className="w-full rounded-xl" initial={{ height: 0 }} animate={{ height: `${n ? 18 + (n / max) * 82 : 0}%` }} transition={{ delay: 0.1 + i * 0.05, type: 'spring', stiffness: 140, damping: 18 }}
                style={{ background: d === today ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 45%, transparent)' }} />
            </div>
            <span className={`text-xs font-bold ${d === today ? 'text-white' : 'text-white/45'}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

const TIPS: { text: string; code?: string }[] = [
  { text: 'Read error messages from the bottom up: the last line says what went wrong, the line number says where.' },
  { text: 'Print things while you work. Checking a value beats guessing it.', code: 'print("total so far:", total)' },
  { text: 'Name variables for what they hold. `count` beats `c`, and future-you will thank you.' },
  { text: 'Stuck? Solve a tiny example by hand first, then turn each step into one line of code.' },
  { text: 'In Python, f-strings make printing painless.', code: 'name = "Ada"\nprint(f"Hi {name}, you have {3 * 7} XP")' },
  { text: 'Off-by-one bugs love loops. Check the first and the last pass of every loop.' },
  { text: 'Small steps win. Run your code after every few lines, not after fifty.' },
];
/** Picked after mount (the page is pre-rendered at build time, so the date must come from the player's clock). */
export function TipOfDay() {
  const [tip, setTip] = useState<(typeof TIPS)[number] | null>(null);
  useEffect(() => setTip(TIPS[Math.floor(Date.now() / 86_400_000) % TIPS.length]), []);
  if (!tip) return <div className="mt-4 h-16 animate-pulse rounded-2xl bg-white/5" />;
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <p className="mt-4 text-lg font-bold leading-snug lg:text-xl">{tip.text}</p>
      {tip.code && <pre className="code-block mt-4">{tip.code}</pre>}
    </motion.div>
  );
}
