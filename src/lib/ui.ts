/** Small bits of screen state shared across components. */
import { create } from 'zustand';

/** True while a big pop-up (like the shop) is open: floating buttons such as Byte's step aside. */
export const useOverlay = create<{ open: number }>(() => ({ open: 0 }));
export const overlayOpened = () => useOverlay.setState(s => ({ open: s.open + 1 }));
export const overlayClosed = () => useOverlay.setState(s => ({ open: Math.max(0, s.open - 1) }));
