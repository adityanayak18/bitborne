/**
 * A small drawn portrait of a character (head and shoulders), for the shop and the player card.
 * The 3D version lives in src/components/three/Adventure.tsx; both read the same `look`.
 */
import { shopItem } from '@/game/shop';

const O = '#1a0f06';

export default function CharacterIcon({ id, size = 40, accent = '#b8f03a', className }: { id: string; size?: number; accent?: string; className?: string }) {
  const it = shopItem(id);
  const look = it?.look ?? { skin: '#f1c49a', shirt: null, pants: '#3a2a1e' };
  const shirt = look.shirt ?? accent;
  const hc = look.headColor ?? '#c0392b';
  const head = look.boxHead
    ? <rect x="12" y="9" width="16" height="15" rx="3" fill={look.skin} stroke={O} strokeWidth="1.4" />
    : <circle cx="20" cy="17" r="8" fill={look.skin} stroke={O} strokeWidth="1.4" />;
  const eyes = look.head === 'hood'
    ? <><rect x="13" y="14.5" width="14" height="4" rx="2" fill="#f1c49a" /><circle cx="17" cy="16.5" r="1.2" fill={O} /><circle cx="23" cy="16.5" r="1.2" fill={O} /></>
    : look.boxHead
      ? <><rect x="15" y="14" width="3.4" height="3.4" rx="1" fill="#7ee0ff" stroke={O} strokeWidth=".8" /><rect x="21.6" y="14" width="3.4" height="3.4" rx="1" fill="#7ee0ff" stroke={O} strokeWidth=".8" /><path d="M16 20.5h8" stroke={O} strokeWidth="1.2" /></>
      : <><circle cx="17" cy="16.5" r="1.2" fill={O} /><circle cx="23" cy="16.5" r="1.2" fill={O} /><path d="M17.5 20.2q2.5 1.6 5 0" fill="none" stroke={O} strokeWidth="1" /></>;

  let top: React.ReactNode = null;
  switch (look.head) {
    case 'crown': top = <path d="M12.5 11V5l3.5 3 4-4.5 4 4.5 3.5-3v6Z" fill={hc} stroke={O} strokeWidth="1.2" strokeLinejoin="round" />; break;
    case 'tiara': top = <path d="M13 10.5q7-4 14 0l-2-3.5-2.5 1.5L20 5l-2.5 3.5L15 7Z" fill={hc} stroke={O} strokeWidth="1" strokeLinejoin="round" />; break;
    case 'horns': top = <><path d="M13 11q-4-3-3-8 3 3 5.5 5.5Z" fill={hc} stroke={O} strokeWidth="1" /><path d="M27 11q4-3 3-8-3 3-5.5 5.5Z" fill={hc} stroke={O} strokeWidth="1" /></>; break;
    case 'helmet': top = <><path d="M11.5 17a8.5 8.5 0 0 1 17 0v1h-17Z" fill={hc} stroke={O} strokeWidth="1.2" /><path d="M20 8.5c3-4 6-4 7-2" fill="none" stroke={look.feather ?? '#d9452e'} strokeWidth="2.4" strokeLinecap="round" /></>; break;
    case 'hood': top = <path d="M11 22V15a9 9 0 0 1 18 0v7l-3-2V15h-12v5Z" fill={hc} stroke={O} strokeWidth="1.2" />; break;
    case 'tricorn': top = <><path d="M8 11.5 20 5l12 6.5-12 2.5Z" fill={hc} stroke={O} strokeWidth="1.2" strokeLinejoin="round" /><path d="M26 7q4-4 7-2" fill="none" stroke={look.feather ?? '#d9452e'} strokeWidth="2.2" strokeLinecap="round" /></>; break;
    case 'wizard': top = <><path d="M10 11.5h20M13 11.5 21 1l5 10.5Z" fill={hc} stroke={O} strokeWidth="1.2" strokeLinejoin="round" /><path d="m21 6 .7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2Z" fill="#ffe27a" /></>; break;
    case 'antenna': top = <><path d="M20 9V4" stroke={O} strokeWidth="1.4" /><circle cx="20" cy="3.5" r="2" fill={hc} stroke={O} strokeWidth="1" /></>; break;
    case 'bubble': top = <circle cx="20" cy="17" r="11" fill={hc} fillOpacity=".35" stroke={O} strokeWidth="1.2" />; break;
    case 'dragon': top = <><path d="M12 13q0-7 8-7t8 7q-2-3-8-3t-8 3Z" fill={hc} stroke={O} strokeWidth="1.1" /><path d="M13 9 9 4l6 3M27 9l4-5-6 3" fill="#e8d9a8" stroke={O} strokeWidth="1" strokeLinejoin="round" /></>; break;
    default: top = <><rect x="10" y="9.5" width="20" height="2.6" rx="1.3" fill="#c0392b" stroke={O} strokeWidth="1" /><rect x="14.5" y="4.5" width="11" height="6" rx="2" fill="#c0392b" stroke={O} strokeWidth="1" /></>;
  }

  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className={className}>
      {look.cape && <path d="M8 40q1-12 12-13 11 1 12 13Z" fill={look.cape} stroke={O} strokeWidth="1.2" />}
      <path d={look.big ? 'M6 40q0-14 14-14t14 14Z' : 'M10 40q0-12 10-12t10 12Z'} fill={shirt} stroke={O} strokeWidth="1.4" />
      {head}
      {eyes}
      {look.beard && <path d="M13.5 19q6.5 9 13 0-1.5 6-6.5 6t-6.5-6Z" fill={look.beard} stroke={O} strokeWidth="1" />}
      {top}
    </svg>
  );
}
