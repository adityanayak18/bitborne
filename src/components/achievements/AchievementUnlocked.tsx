'use client';
/**
 * AchievementUnlocked — the "pop" reward moment.
 *
 * Choreography (≈1.4s to settle, then holds):
 *   0ms     backdrop dims, light rays start spinning
 *   80ms    medallion drops from above → squash on "impact" → overshoot pop to scale 1
 *   260ms   shockwave ring + particle burst + haptic triple-tap
 *   420ms   foil ribbon "ACHIEVEMENT UNLOCKED" slides out from behind the medallion
 *   560ms   title/description stagger in, XP counter rolls up
 *   hold    foil shimmer sweeps, medallion bobs; a progress bar counts down auto-dismiss
 *
 * Respects prefers-reduced-motion (crossfade only, no particles / rays / shake).
 * Rarity drives the whole palette, so a legendary unlock looks different from a common one.
 */
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { AchievementIcon } from '@/components/icons';
import { useEffect, useMemo, useRef } from 'react';
import type { AchievementDef, Rarity } from '../../game/engine';
import { useProgress } from '../../game/progressStore';
import { haptic } from '../../lib/haptics';

// ─────────────────────── Rarity palettes ───────────────────────

interface Palette { label: string; a: string; b: string; c: string; glow: string; ink: string; particles: string[] }

const PALETTES: Record<Rarity, Palette> = {
  common:    { label: 'Common',    a: '#E4FF8A', b: '#C8FF2E', c: '#7DA800', glow: '200,255,46',  ink: '#141a00', particles: ['#C8FF2E', '#E4FF8A', '#FFF3DC', '#FFD23F'] },
  rare:      { label: 'Rare',      a: '#FFB36B', b: '#FF7A1A', c: '#C24A00', glow: '255,122,26',  ink: '#1f0c00', particles: ['#FF7A1A', '#FFB36B', '#FFF3DC', '#FFD23F'] },
  epic:      { label: 'Epic',      a: '#FFA3CD', b: '#FF4FA3', c: '#B0165F', glow: '255,79,163',  ink: '#2b0016', particles: ['#FF4FA3', '#FFA3CD', '#FFF3DC', '#FF7A1A', '#FFD23F'] },
  legendary: { label: 'Legendary', a: '#FDE68A', b: '#F59E0B', c: '#EF4444', glow: '245,158,11',  ink: '#451a03', particles: ['#FDE68A', '#FBBF24', '#FFF3DC', '#F97316', '#FB7185'] },
};

// ─────────────────────── Particles ───────────────────────

type Shape = 'chip' | 'dot' | 'spark' | 'bracket';
interface Particle { x: number; y: number; r: number; size: number; color: string; shape: Shape; delay: number; dur: number }

/** Deterministic PRNG so a given achievement always bursts the same way (no hydration mismatch). */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

function makeParticles(seed: string, palette: Palette, count: number): Particle[] {
  const r = rng(seed);
  const shapes: Shape[] = ['chip', 'chip', 'dot', 'spark', 'bracket'];
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.6;
    const dist = 110 + r() * 120;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.85 - 20, // slight upward bias, like it was thrown
      r: (r() - 0.5) * 540,
      size: 6 + r() * 9,
      color: palette.particles[Math.floor(r() * palette.particles.length)],
      shape: shapes[Math.floor(r() * shapes.length)],
      delay: r() * 0.08,
      dur: 0.9 + r() * 0.5,
    };
  });
}

function ParticleShape({ p }: { p: Particle }) {
  if (p.shape === 'dot') return <span className="block rounded-full" style={{ width: p.size * 0.7, height: p.size * 0.7, background: p.color }} />;
  if (p.shape === 'spark') return <span className="block font-black leading-none" style={{ fontSize: p.size * 1.6, color: p.color }}>✦</span>;
  // Code-flavoured confetti: tiny brackets. A small nod to what the player just did.
  if (p.shape === 'bracket') return <span className="block font-mono font-bold leading-none" style={{ fontSize: p.size * 1.4, color: p.color }}>{'{}'}</span>;
  return <span className="block rounded-[2px]" style={{ width: p.size, height: p.size * 0.45, background: p.color }} />;
}

// ─────────────────────── XP counter ───────────────────────

function RollingXp({ value, delay }: { value: number; delay: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, v => `+${Math.round(v)} XP`);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [mv, value, delay]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

// ─────────────────────── The medallion ───────────────────────

function Medallion({ icon, palette, still }: { icon: React.ReactNode; palette: Palette; still: boolean }) {
  return (
    <motion.div
      className="relative grid place-items-center"
      style={{ width: 132, height: 132 }}
      initial={still ? { opacity: 0 } : { y: -260, scaleX: 0.9, scaleY: 1.15, rotate: -14 }}
      animate={still ? { opacity: 1 } : {
        y: [-260, 0, -6, 0],
        scaleX: [0.9, 1.28, 0.94, 1],     // squash on impact, then pop
        scaleY: [1.15, 0.72, 1.08, 1],
        rotate: [-14, 4, -2, 0],
      }}
      transition={still ? { duration: 0.2 } : { duration: 0.7, delay: 0.08, times: [0, 0.36, 0.68, 1], ease: 'easeOut' }}
    >
      {/* Idle bob after landing */}
      <motion.div
        className="absolute inset-0"
        animate={still ? {} : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, delay: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Outer hex — rarity gradient */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0% 50%)',
            background: `linear-gradient(145deg, ${palette.a}, ${palette.b} 45%, ${palette.c})`,
            filter: `drop-shadow(0 18px 30px rgba(${palette.glow},0.55))`,
          }}
        />
        {/* Inner bevel */}
        <div
          className="absolute inset-[9px]"
          style={{
            clipPath: 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0% 50%)',
            background: `radial-gradient(120% 90% at 30% 20%, rgba(255,255,255,0.55), rgba(255,255,255,0) 45%), linear-gradient(160deg, ${palette.b}, ${palette.c})`,
            boxShadow: 'inset 0 -10px 24px rgba(0,0,0,0.35)',
          }}
        />
        {/* Foil sweep across the medallion */}
        {!still && (
          <motion.div
            className="absolute inset-[9px] mix-blend-overlay"
            style={{ clipPath: 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0% 50%)', background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.9) 50%, transparent 65%)', backgroundSize: '250% 100%' }}
            animate={{ backgroundPositionX: ['150%', '-50%'] }}
            transition={{ duration: 1.6, delay: 0.9, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
          />
        )}
        <span className="absolute inset-0 grid place-items-center text-[54px] drop-shadow-[0_4px_0_rgba(0,0,0,0.25)]" aria-hidden>{icon}</span>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────── Main component ───────────────────────

export interface AchievementUnlockedProps {
  achievement: AchievementDef | null;
  onDismiss: () => void;
  /** Auto-dismiss after ms (0 = stay until tapped). */
  autoDismissMs?: number;
}

export function AchievementUnlocked({ achievement, onDismiss, autoDismissMs = 4200 }: AchievementUnlockedProps) {
  const reduced = useReducedMotion() ?? false;
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!achievement) return;
    const hap = setTimeout(() => haptic(achievement.rarity === 'common' ? 'success' : 'pop'), reduced ? 0 : 260);
    const auto = autoDismissMs ? setTimeout(onDismiss, autoDismissMs) : undefined;
    btnRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onDismiss();
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(hap); clearTimeout(auto); window.removeEventListener('keydown', onKey); };
  }, [achievement, autoDismissMs, onDismiss, reduced]);

  return (
    <AnimatePresence mode="wait">
      {achievement && (
        <AchievementStage key={achievement.id} a={achievement} reduced={reduced} onDismiss={onDismiss} autoDismissMs={autoDismissMs} btnRef={btnRef} />
      )}
    </AnimatePresence>
  );
}

function AchievementStage({ a, reduced, onDismiss, autoDismissMs, btnRef }: {
  a: AchievementDef; reduced: boolean; onDismiss: () => void; autoDismissMs: number; btnRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const palette = PALETTES[a.rarity];
  const particleCount = { common: 18, rare: 26, epic: 34, legendary: 44 }[a.rarity];
  const particles = useMemo(() => makeParticles(a.id, palette, particleCount), [a.id, palette, particleCount]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center px-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ach-title"
      aria-describedby="ach-desc"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      {/* Backdrop: tinted with the rarity color, not plain black */}
      <motion.button
        aria-label="Dismiss"
        tabIndex={-1}
        onClick={onDismiss}
        className="absolute inset-0 cursor-default backdrop-blur-[6px]"
        style={{ background: `radial-gradient(60% 50% at 50% 45%, rgba(${palette.glow},0.28), rgba(15,12,10,0.86) 70%)` }}
      />

      {/* Camera-shake wrapper on impact */}
      <motion.div
        className="relative w-full max-w-[340px]"
        animate={reduced ? {} : { x: [0, -5, 4, -2, 0], y: [0, 3, -2, 1, 0] }}
        transition={{ duration: 0.32, delay: 0.3 }}
        exit={reduced ? { opacity: 0 } : { scale: 0.85, y: 30, opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } }}
      >
        {/* Light rays */}
        {!reduced && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[66px] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2"
            style={{
              background: `repeating-conic-gradient(from 0deg, rgba(${palette.glow},0.32) 0deg 7deg, transparent 7deg 22deg)`,
              maskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
              WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
            }}
            initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
            animate={{ opacity: 1, scale: 1, rotate: 360 }}
            transition={{ opacity: { duration: 0.5, delay: 0.25 }, scale: { duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }, rotate: { duration: 24, repeat: Infinity, ease: 'linear' } }}
          />
        )}

        {/* Medallion + burst, anchored at the top of the card */}
        <div className="relative z-20 mx-auto grid h-[132px] w-[132px] place-items-center">
          {!reduced && (
            <>
              {/* Shockwave */}
              <motion.span
                aria-hidden
                className="absolute rounded-full"
                style={{ width: 132, height: 132, border: `3px solid rgba(${palette.glow},0.9)` }}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 2.6], opacity: [0.9, 0] }}
                transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
              />
              {/* Particles */}
              {particles.map((p, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute"
                  initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
                  animate={{ x: p.x, y: [0, p.y, p.y + 60], scale: [0, 1.2, 0.9], rotate: p.r, opacity: [1, 1, 0] }}
                  transition={{ duration: p.dur, delay: 0.3 + p.delay, ease: [0.12, 0.8, 0.3, 1], times: [0, 0.55, 1] }}
                >
                  <ParticleShape p={p} />
                </motion.span>
              ))}
            </>
          )}
          <Medallion icon={<AchievementIcon id={a.id} size={58} />} palette={palette} still={reduced} />
        </div>

        {/* Card */}
        <motion.div
          className="relative z-10 -mt-[54px] overflow-hidden rounded-[28px] px-6 pb-5 pt-[70px] text-center"
          style={{
            background: '#1b1613',
            border: `2px solid rgba(${palette.glow},0.7)`, boxShadow: `6px 7px 0 0 rgba(${palette.glow},0.9), 0 30px 80px -20px rgba(${palette.glow},0.5)`,
          }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduced ? { duration: 0.2 } : { type: 'spring', stiffness: 380, damping: 22, delay: 0.32 }}
        >
          {/* Subtle code-grid texture */}
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)', backgroundSize: '18px 18px', maskImage: 'linear-gradient(180deg, black, transparent 70%)' }} />

          {/* Foil ribbon */}
          <motion.div
            className="relative mx-auto mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.22em]"
            style={{ color: palette.ink, background: `linear-gradient(90deg, ${palette.a}, ${palette.b}, ${palette.a})`, backgroundSize: '200% 100%' }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scaleX: 0.2, y: -8 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scaleX: 1, y: 0, backgroundPositionX: ['0%', '200%'] }}
            transition={{ opacity: { delay: 0.42 }, scaleX: { type: 'spring', stiffness: 500, damping: 18, delay: 0.42 }, y: { delay: 0.42 }, backgroundPositionX: { duration: 3, repeat: Infinity, ease: 'linear' } }}
          >
            <span aria-hidden>▲</span> Achievement unlocked
          </motion.div>

          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: reduced ? 0 : 0.56 } } }}>
            <motion.h2
              id="ach-title"
              variants={stagger(reduced)}
              className="text-[28px] font-black leading-[1.05] tracking-[-0.02em] text-white"
              style={{ textShadow: `0 2px 24px rgba(${palette.glow},0.6)` }}
            >
              {a.title}
            </motion.h2>
            <motion.p id="ach-desc" variants={stagger(reduced)} className="mx-auto mt-2 max-w-[24ch] text-[15px] leading-snug text-white/70">
              {a.description}
            </motion.p>

            <motion.div variants={stagger(reduced)} className="mt-4 flex items-center justify-center gap-2">
              <span className="rounded-xl px-3 py-1.5 font-mono text-sm font-bold"
                style={{ color: palette.a, background: `rgba(${palette.glow},0.14)`, boxShadow: `inset 0 0 0 1px rgba(${palette.glow},0.35)` }}>
                <RollingXp value={a.xpBonus} delay={reduced ? 0 : 0.7} />
              </span>
              <span className="rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white/60 ring-1 ring-white/10">
                {palette.label}
              </span>
            </motion.div>

            <motion.button
              ref={btnRef}
              variants={stagger(reduced)}
              onClick={onDismiss}
              whileTap={{ scale: 0.94, y: 2 }}
              className="relative mt-5 w-full rounded-2xl py-3.5 text-base font-black uppercase tracking-wide outline-none focus-visible:ring-4"
              style={{
                color: palette.ink,
                background: `linear-gradient(180deg, ${palette.a}, ${palette.b})`,
                border: '2px solid #0f0c0a', boxShadow: `0 5px 0 ${palette.c}, 0 5px 0 2px #0f0c0a`, // chunky "pressable" game button
              }}
            >
              Claim
            </motion.button>
          </motion.div>

          {/* Auto-dismiss timer bar */}
          {autoDismissMs > 0 && (
            <motion.div
              aria-hidden
              className="absolute bottom-0 left-0 h-[3px] origin-left"
              style={{ width: '100%', background: `linear-gradient(90deg, ${palette.a}, ${palette.c})` }}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: autoDismissMs / 1000, ease: 'linear' }}
            />
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

const stagger = (reduced: boolean) => ({
  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring' as const, stiffness: 420, damping: 26 } },
});

/**
 * Drop once near the app root. Plays queued unlocks one at a time, so
 * three achievements earned at once arrive as three distinct moments.
 */
export function AchievementHost() {
  const current = useProgress(s => s.achievementQueue[0] ?? null);
  const shift = useProgress(s => s.shiftAchievement);
  return <AchievementUnlocked achievement={current} onDismiss={shift} />;
}
