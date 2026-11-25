/**
 * Bitborne's game icons: drawn shapes with a dark outline and a highlight, like the icons in a
 * mobile game, instead of emoji. Each takes a size; colours are baked in so they read on wood,
 * parchment and the 3D world alike.
 */
type P = { size?: number; className?: string };
const O = '#1a0f06';   // outline
const SW = 1.6;

const svg = (size: number, className: string | undefined, children: React.ReactNode) => (
  <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className={className} strokeLinejoin="round" strokeLinecap="round">{children}</svg>
);

export const Flame = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M12 2.5c1.2 3 4.8 4.6 4.8 9.3a4.8 4.8 0 0 1-9.6 0c0-2.3 1.2-3.5 2-4.6.4 1.6 1.2 2.4 2 2.6C10.6 7.4 11 4.6 12 2.5Z" fill="#ff7a1a" stroke={O} strokeWidth={SW} />
  <path d="M12 11.5c.9 1.3 2.3 2 2.3 4a2.3 2.3 0 0 1-4.6 0c0-1.3.8-2 1.3-2.6.3.6.6.9 1 .9-.1-.8-.1-1.6 0-2.3Z" fill="#ffd23f" />
</>);

export const Coin = ({ size = 22, className }: P) => svg(size, className, <>
  <ellipse cx="12" cy="13" rx="8.5" ry="8.5" fill="#c98a12" stroke={O} strokeWidth={SW} />
  <ellipse cx="12" cy="11.6" rx="8.5" ry="8" fill="#f5b32f" stroke={O} strokeWidth={SW} />
  <ellipse cx="12" cy="11.6" rx="5.4" ry="5" fill="#ffd23f" stroke="#b07a0c" strokeWidth={1} />
  <path d="M10.6 9.2h2.6M12 9.2v5" stroke="#b07a0c" strokeWidth={1.4} />
  <path d="M7 7.6c1-1.4 2.6-2.2 4.4-2.3" stroke="#fff6cf" strokeWidth={1.2} fill="none" />
</>);

export const Star = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="m12 2.8 2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 16.8l-5.5 3 1.2-6.2-4.6-4.3 6.2-.8L12 2.8Z" fill="#b8f03a" stroke={O} strokeWidth={SW} />
  <path d="M12 6.2 10.5 9.4" stroke="#efffc0" strokeWidth={1.3} />
</>);

export const Hut = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M4.5 11.5h15V20a.8.8 0 0 1-.8.8H5.3a.8.8 0 0 1-.8-.8v-8.5Z" fill="#f2e4c6" stroke={O} strokeWidth={SW} />
  <path d="M2.5 12 12 3.5l9.5 8.5" fill="#d9442e" stroke={O} strokeWidth={SW} />
  <path d="M10 20.8v-5h4v5" fill="#8b5a2b" stroke={O} strokeWidth={SW} />
  <path d="M6.2 10.4 12 5.4" stroke="#ff8a6a" strokeWidth={1.2} />
</>);

export const Anvil = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M3 7.5h13.5c2.5 0 4.5 1.2 4.5 2.8H16.5L15 13.5H9L7.5 10.3H5A2 2 0 0 1 3 8.3v-.8Z" fill="#9aa0a8" stroke={O} strokeWidth={SW} />
  <path d="M9 13.5h6l1 4.5H8l1-4.5Z" fill="#6b7078" stroke={O} strokeWidth={SW} />
  <path d="M6.5 18h11v2.5h-11z" fill="#8b5a2b" stroke={O} strokeWidth={SW} />
  <path d="M5 9h10" stroke="#e2e6ea" strokeWidth={1.1} />
  <path d="m18.5 3-2 2.2M20.5 4.5l-2.3.9" stroke="#ffd23f" strokeWidth={1.4} />
</>);

export const Scroll = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M6 4.5h11a2 2 0 0 1 2 2V19a1.5 1.5 0 0 1-1.5 1.5H7.5A2.5 2.5 0 0 1 5 18V6.5" fill="#f6e8c8" stroke={O} strokeWidth={SW} />
  <path d="M5 6.5a2 2 0 1 1 2.2 2H5" fill="#e2c48f" stroke={O} strokeWidth={SW} />
  <path d="M9 10.5v6M12 13v3.5M15 9v7.5" stroke="#d9442e" strokeWidth={2} />
</>);

export const Shield = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M12 2.8 19.5 5.6v5.6c0 4.6-3.2 8.2-7.5 10-4.3-1.8-7.5-5.4-7.5-10V5.6L12 2.8Z" fill="#ff5fa8" stroke={O} strokeWidth={SW} />
  <circle cx="12" cy="10" r="2.6" fill="#fff3dc" stroke={O} strokeWidth={1.3} />
  <path d="M7.8 16.2c1-2 2.6-2.9 4.2-2.9s3.2.9 4.2 2.9" fill="#fff3dc" stroke={O} strokeWidth={1.3} />
  <path d="M7 6.5 12 4.6" stroke="#ffc2df" strokeWidth={1.2} />
</>);

export const Ship = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M3 15h18l-2.6 4.6a1 1 0 0 1-.9.5H6.5a1 1 0 0 1-.9-.5L3 15Z" fill="#8b5a2b" stroke={O} strokeWidth={SW} />
  <path d="M12 3v12" stroke={O} strokeWidth={SW} />
  <path d="M12 4c3.6 1.6 5.8 4.6 6 9.5h-6V4Z" fill="#fff6ea" stroke={O} strokeWidth={SW} />
  <path d="M11 6.5c-2.6 1.6-4.2 3.8-4.5 7H11v-7Z" fill="#ffd23f" stroke={O} strokeWidth={SW} />
  <path d="M12 3h3l-1 1.4 1 1.4h-3" fill="#ff4d2e" stroke={O} strokeWidth={1.2} />
</>);

export const MapIcon = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20V6.5Z" fill="#f6e8c8" stroke={O} strokeWidth={SW} />
  <path d="M8.5 4v13.5M15.5 6.5V20" stroke="#c9a06a" strokeWidth={1.2} />
  <path d="m11 9 2 2m0-2-2 2" stroke="#d9442e" strokeWidth={1.8} />
  <path d="M5.5 15c1.5-1 2.5-.5 3.5-1.5s2.4-.4 3.2.7" stroke="#5fae3a" strokeWidth={1.4} fill="none" strokeDasharray="1.6 1.6" />
</>);

export const Bolt = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M13.5 2.5 5 13.5h6l-1.5 8 9-11.5h-6l1-7.5Z" fill="#ffd23f" stroke={O} strokeWidth={SW} />
  <path d="M12.3 5.5 8.5 11" stroke="#fff6cf" strokeWidth={1.2} />
</>);

export const CloudSave = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M7 18.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.7-1.3A4.7 4.7 0 0 1 17.5 18.5H7Z" fill="#fff6ea" stroke={O} strokeWidth={SW} />
  <path d="M12 10v5.5m-2.3-2.3L12 15.5l2.3-2.3" stroke="#5fae3a" strokeWidth={2} fill="none" />
</>);

export const Chest = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M3.5 10.5h17v8.2a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-8.2Z" fill="#8b5a2b" stroke={O} strokeWidth={SW} />
  <path d="M3.5 10.5V8a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v2.5h-17Z" fill="#a8703c" stroke={O} strokeWidth={SW} />
  <path d="M3.5 10.5h17" stroke="#f5b32f" strokeWidth={2.2} />
  <rect x="10" y="9" width="4" height="5" rx="1" fill="#ffd23f" stroke={O} strokeWidth={1.3} />
</>);

export const Skull = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M12 3a7 7 0 0 0-7 7c0 2.4 1.1 4 2.6 5v2.6c0 .8.6 1.4 1.4 1.4h6c.8 0 1.4-.6 1.4-1.4V15c1.5-1 2.6-2.6 2.6-5a7 7 0 0 0-7-7Z" fill="#fff6ea" stroke={O} strokeWidth={SW} />
  <circle cx="9.3" cy="10.5" r="1.8" fill={O} />
  <circle cx="14.7" cy="10.5" r="1.8" fill={O} />
  <path d="M12 13.2v1.4M10.5 19v-2M13.5 19v-2" stroke={O} strokeWidth={1.3} />
</>);

export const Back = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke={O} strokeWidth={5} />
  <path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="#fff6ea" strokeWidth={2.4} />
</>);

export const Compass = ({ size = 22, className }: P) => svg(size, className, <>
  <circle cx="12" cy="12" r="9" fill="#f6e8c8" stroke={O} strokeWidth={SW} />
  <path d="m12 5.5 2.2 6.5L12 18.5 9.8 12 12 5.5Z" fill="#d9442e" stroke={O} strokeWidth={1.2} />
  <path d="M12 12 14.2 12 12 18.5 9.8 12Z" fill="#fff6ea" stroke={O} strokeWidth={1.2} />
  <circle cx="12" cy="12" r="1.2" fill={O} />
</>);

export const Gem = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M6.5 4h11l4 5.2L12 21 2.5 9.2 6.5 4Z" fill="#ff5fa8" stroke={O} strokeWidth={SW} />
  <path d="M2.5 9.2h19M9 4l-1.6 5.2L12 21l4.6-11.8L15 4" stroke={O} strokeWidth={1.1} fill="none" />
  <path d="M7.4 9.2 12 21 9 9.2Z" fill="#ffc2df" opacity="0.8" />
</>);

export const Trophy = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M7 3.5h10v5a5 5 0 0 1-10 0v-5Z" fill="#f5b32f" stroke={O} strokeWidth={SW} />
  <path d="M7 5.5H4.5v1.5A3 3 0 0 0 7.4 10M17 5.5h2.5v1.5a3 3 0 0 1-2.9 3" fill="none" stroke={O} strokeWidth={SW} />
  <path d="M10.5 13.2h3l.6 3.8h-4.2l.6-3.8Z" fill="#d99a1c" stroke={O} strokeWidth={SW} />
  <rect x="7.5" y="17" width="9" height="3.5" rx="0.8" fill="#8b5a2b" stroke={O} strokeWidth={SW} />
  <path d="M9 5v3.2" stroke="#fff6cf" strokeWidth={1.3} />
</>);

/** The drawn icon for each achievement. */
export const Clock = ({ size = 22, className }: P) => svg(size, className, <>
  <circle cx="12" cy="13.2" r="8.4" fill="#fff3dc" stroke={O} strokeWidth={SW} />
  <path d="M12 8.6V13.2l3.1 2" fill="none" stroke={O} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" />
  <path d="M9.4 2.6h5.2" stroke={O} strokeWidth={SW} strokeLinecap="round" />
</>);

export function AchievementIcon({ id, size = 28 }: { id: string; size?: number }) {
  const I = ({ 'first-run': Star, 'streak-3': Flame, 'streak-7': Bolt, 'streak-30': Gem, 'boss-1': Skull, speedrun: Compass, 'level-10': Trophy, 'roadmap-1': Scroll } as Record<string, (p: P) => React.ReactNode>)[id] ?? Star;
  return <>{I({ size })}</>;
}

/** A market stall with a striped awning: the trading post. */
export const Stall = ({ size = 22, className }: P) => svg(size, className, <>
  <path d="M4.5 11h15v9.2a.8.8 0 0 1-.8.8H5.3a.8.8 0 0 1-.8-.8V11Z" fill="#c98a4b" stroke={O} strokeWidth={SW} />
  <path d="M7.5 21v-5.5h4V21" fill="#7a4a24" stroke={O} strokeWidth={SW} />
  <path d="M13.5 14.5h3.5v3h-3.5z" fill="#ffd23f" stroke={O} strokeWidth={1.2} />
  <path d="M3 6.5 5 3h14l2 3.5v1.8a2 2 0 0 1-3.6 1.2 2 2 0 0 1-3.6 0 2 2 0 0 1-3.6 0 2 2 0 0 1-3.6 0A2 2 0 0 1 3 8.3V6.5Z" fill="#f4efe4" stroke={O} strokeWidth={SW} />
  <path d="M6.6 3 5.2 9.6M11.2 3l-.6 6.6M15.8 3l.6 6.6" stroke="#d9442e" strokeWidth={2.2} />
</>);
