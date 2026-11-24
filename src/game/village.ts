/**
 * Turns the catalog and the player's progress into the village: a town per language,
 * a district per level that has a track, a house per day (done, open now, or locked).
 */
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import type { VillageDistrict, VillageTown } from '@/components/three/VillageScene';
import { LANGUAGES, LEVELS, ROADMAPS } from './content/catalog';
import { addDays, isDayUnlocked, localDayKey } from './engine';
import { useProgress } from './progressStore';

const SHORT: Record<string, string> = { python: 'Python Isle', js: 'JavaScript Atoll', html: 'HTML Palms', css: 'CSS Blossom Isle', java: 'Java Pines', c: 'C Quarry', cpp: 'C++ Forge' };

export function useVillageTowns(): VillageTown[] {
  const s = useProgress(useShallow(st => ({ enrollments: st.enrollments, activeRoadmapId: st.activeRoadmapId, timeZone: st.timeZone, unlockAll: st.unlockAll })));
  return useMemo(() => {
    const today = localDayKey(new Date(), s.timeZone);
    const active = ROADMAPS.find(r => r.id === s.activeRoadmapId);
    return LANGUAGES.map(lang => {
      const districts: VillageDistrict[] = LEVELS
        .map(level => ROADMAPS.find(r => r.language === lang.id && r.level === level.id))
        .filter((r): r is NonNullable<typeof r> => !!r)
        .map(r => {
          const enr = s.enrollments[r.id];
          const done = new Set(enr?.completedDayIds ?? []);
          const started = s.unlockAll ? addDays(today, -r.days.length) : enr?.startedOn ?? today;
          return {
            roadmapId: r.id,
            levelName: LEVELS.find(l => l.id === r.level)!.name,
            enrolled: !!enr,
            active: r.id === s.activeRoadmapId,
            houses: r.days.map(d => ({
              id: d.id, dayIndex: d.dayIndex, title: d.title, isBoss: !!d.isBoss,
              state: !enr ? 'locked' : done.has(d.id) ? 'done' : isDayUnlocked(d, started, today, done, r) ? 'current' : 'locked',
            })),
          } satisfies VillageDistrict;
        });
      return { id: lang.id, name: SHORT[lang.id] ?? lang.name, glyph: lang.glyph, color: lang.color, districts, active: active?.language === lang.id };
    });
  }, [s]);
}
