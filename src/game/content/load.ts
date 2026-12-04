/**
 * Loads the full lessons (lessons.ts, megabytes) on demand. Pages that never show a lesson
 * don't download them; the light index in catalog.ts covers everything else.
 */
import { useEffect, useState } from 'react';

type Lessons = typeof import('./lessons');

let mod: Lessons | null = null;
let pending: Promise<Lessons> | null = null;

/** Starts loading (once) and resolves when the lessons are ready. */
export function loadLessons(): Promise<Lessons> {
  pending ??= import('./lessons').then(m => (mod = m), e => { pending = null; throw e; });
  return pending;
}

/** The lessons if they have loaded, else null (and starts loading them). */
export function lessonsNow(): Lessons | null {
  if (!mod && typeof window !== 'undefined') loadLessons().catch(() => {});
  return mod;
}

/** The lessons for a component: null until they arrive, then it re-renders. */
export function useLessons(): Lessons | null {
  const [m, setM] = useState(mod);
  useEffect(() => {
    if (m) return;
    let live = true;
    const get = () => loadLessons().then(x => { if (live) setM(x); }, () => { if (live) setTimeout(get, 3000); });
    get();
    return () => { live = false; };
  }, [m]);
  return m;
}
