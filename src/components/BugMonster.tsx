/**
 * The bug monster: Bitborne's boss character, drawn in the app's own palette so it doesn't
 * depend on how a platform renders an emoji. `beaten` swaps its eyes for crosses.
 */
export default function BugMonster({ size = 64, beaten = false }: { size?: number; beaten?: boolean }) {
  const eye = (cx: number) => beaten ? (
    <g stroke="#0f0c0a" strokeWidth="3.5" strokeLinecap="round">
      <path d={`M${cx - 5} 27 l10 10`} /><path d={`M${cx + 5} 27 l-10 10`} />
    </g>
  ) : (
    <g>
      <ellipse cx={cx} cy="32" rx="7.5" ry="9" fill="#fff3dc" stroke="#0f0c0a" strokeWidth="2.5" />
      <circle cx={cx + 1.5} cy="34" r="3.6" fill="#0f0c0a" />
      <circle cx={cx + 2.8} cy="32.4" r="1.2" fill="#fff3dc" />
    </g>
  );
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 80 80">
      <defs>
        <linearGradient id="bb-monster" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7a1a" /><stop offset="1" stopColor="#ff2e7e" />
        </linearGradient>
      </defs>
      {/* antennae */}
      <g stroke="#0f0c0a" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M28 16 Q22 6 14 8" /><path d="M52 16 Q58 6 66 8" />
      </g>
      <circle cx="13" cy="8" r="4.5" fill="#ffd23f" stroke="#0f0c0a" strokeWidth="2.5" />
      <circle cx="67" cy="8" r="4.5" fill="#ffd23f" stroke="#0f0c0a" strokeWidth="2.5" />
      {/* legs */}
      <g stroke="#0f0c0a" strokeWidth="4" strokeLinecap="round">
        <path d="M14 40 l-9 -4" /><path d="M13 52 l-10 3" /><path d="M66 40 l9 -4" /><path d="M67 52 l10 3" />
      </g>
      {/* body */}
      <path d="M40 12 C60 12 70 26 70 44 C70 62 58 72 40 72 C22 72 10 62 10 44 C10 26 20 12 40 12 Z" fill="url(#bb-monster)" stroke="#0f0c0a" strokeWidth="3" />
      <ellipse cx="28" cy="24" rx="9" ry="4" fill="#fff3dc" opacity="0.35" transform="rotate(-24 28 24)" />
      {eye(29)}{eye(51)}
      {/* mouth with teeth */}
      <path d="M24 52 Q40 66 56 52 Z" fill="#0f0c0a" />
      <path d="M28 53.5 l4 6 l4 -5 l4 6 l4 -6 l4 5 l4 -6 Z" fill="#fff3dc" />
    </svg>
  );
}
