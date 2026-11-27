/**
 * Personalization: how Bitborne looks and feels for this player. Saved on the device.
 *
 *   accent       the colour used for highlights, the main button and the active tab
 *   motion       'full' animations, or 'calm' (also chosen automatically when the device
 *                asks for reduced motion)
 *   background   'full' 3D shapes + colour glow, 'glow' colour glow only, 'off' plain
 *   textSize     scales the whole interface
 *   editorFontSize  code editor text size
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Accent = 'lime' | 'pink' | 'tang' | 'sun' | 'ember';
export type Motion = 'full' | 'calm';
export type Background = 'full' | 'glow' | 'off';
export type TextSize = 'normal' | 'large' | 'xlarge';

export const ACCENTS: { id: Accent; name: string; hex: string; ink: string; edge: string }[] = [
  { id: 'lime', name: 'Meadow', hex: '#b8f03a', ink: '#142000', edge: '#4f7a00' },
  { id: 'pink', name: 'Bubblegum', hex: '#ff4fa3', ink: '#2b0016', edge: '#a01558' },
  { id: 'tang', name: 'Tangerine', hex: '#ff7a1a', ink: '#1f0c00', edge: '#9a3d00' },
  { id: 'sun', name: 'Sunshine', hex: '#ffd23f', ink: '#1f1700', edge: '#a37f00' },
  { id: 'ember', name: 'Ember', hex: '#ff4d2e', ink: '#260500', edge: '#9c1d08' },
];

interface SettingsState {
  accent: Accent;
  motion: Motion;
  background: Background;
  textSize: TextSize;
  editorFontSize: number;
  /** The hero's name on the map. Empty = use the first name from the account, or "Adventurer". */
  nickname: string;
  /** The guided tour for new players: which step they are on (-1 = not started yet, 99 = finished or skipped). */
  tour: number;
  /** Who agreed to making an account on this device: an adult, or a parent for a child. */
  consent: 'adult' | 'parent' | null;
  /** Reward heroes whose "unlocked!" pop-up the player has already seen. */
  seenRewards: string[];
  /** Lessons: read each slide aloud automatically. */
  autoRead: boolean;
  /** Days whose lesson has been shown (so it plays once, before the first task). */
  seenLessons: string[];
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
}

export const useSettings = create<SettingsState>()(persist(
  set => ({
    accent: 'lime', motion: 'full', background: 'full', textSize: 'normal', editorFontSize: 14, nickname: '', tour: -1, consent: null, seenRewards: [], autoRead: false, seenLessons: [],
    set: patch => set(patch),
  }),
  { name: 'bitborne-settings', version: 1, storage: createJSONStorage(() => localStorage) },
));

const TEXT_SCALE: Record<TextSize, string> = { normal: '100%', large: '112.5%', xlarge: '125%' };

/** Applies the settings to the page (CSS variables on <html>). Mount once in the app shell. */
export function useApplySettings() {
  const { accent, textSize, motion } = useSettings();
  useEffect(() => {
    const a = ACCENTS.find(x => x.id === accent) ?? ACCENTS[0];
    const root = document.documentElement;
    root.style.setProperty('--accent', a.hex);
    root.style.setProperty('--accent-ink', a.ink);
    root.style.setProperty('--accent-edge', a.edge);
    root.style.fontSize = TEXT_SCALE[textSize];
    root.dataset.motion = motion;
  }, [accent, textSize, motion]);
}
