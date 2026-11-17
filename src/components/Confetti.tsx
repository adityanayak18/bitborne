'use client';
/**
 * A one-shot burst of confetti from the centre of its (relatively positioned) parent.
 * Mount it when something good happens; it plays once and then renders nothing visible.
 * Skipped entirely for people who ask for reduced motion.
 */
import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

const COLOURS = ['#c8ff2e', '#ff4fa3', '#ff7a1a', '#ffd23f', '#fff3dc'];

export default function Confetti({ count = 26, seed = 1 }: { count?: number; seed?: number }) {
  const reduced = useReducedMotion();
  const bits = useMemo(() => {
    let h = (seed * 2654435761) >>> 0;
    const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.7;
      const dist = 70 + r() * 130;
      return {
        x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 40, rot: (r() - 0.5) * 720,
        w: 6 + r() * 8, round: r() > 0.6, colour: COLOURS[i % COLOURS.length], delay: r() * 0.08, dur: 0.8 + r() * 0.5,
      };
    });
  }, [count, seed]);

  if (reduced) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-10 block h-0 w-0">
      {bits.map((b, i) => (
        <motion.span
          key={i} className="absolute block"
          style={{ width: b.w, height: b.round ? b.w : b.w * 0.45, borderRadius: b.round ? '50%' : 2, background: b.colour }}
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 90], scale: [0, 1.2, 0.8], rotate: b.rot, opacity: [1, 1, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: [0.12, 0.8, 0.3, 1], times: [0, 0.5, 1] }}
        />
      ))}
    </span>
  );
}
