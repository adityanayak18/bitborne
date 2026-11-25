'use client';
/**
 * Route transition. Next.js re-mounts a template on every navigation, so each screen
 * rises into place instead of snapping. Reduced-motion users get a plain fade.
 *
 * The very first screen is shown straight away: the server-rendered page must be visible
 * before the JavaScript arrives, or slow phones stare at an empty screen for seconds.
 */
import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';

let firstScreen = true;

export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const animateIn = !firstScreen;
  useEffect(() => { firstScreen = false; }, []);
  return (
    <motion.div
      initial={animateIn ? (reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }) : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}
