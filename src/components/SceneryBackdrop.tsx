'use client';
/**
 * The painted world behind every inner screen: sky, sun, distant island silhouettes, the sea
 * with rolling wave lines, and drifting clouds. It is the same world as the 3D archipelago,
 * seen from a beach, so every page feels like part of the game rather than a web page.
 *
 * Pure SVG + CSS animation: no WebGL, cheap on phones. A dark veil keeps text readable.
 * `animated` false (calm motion / "glow" background setting) freezes the clouds and waves.
 */
import { useEffect, useState } from 'react';

type Tod = 'day' | 'golden' | 'night';
const PALETTE: Record<Tod, { top: string; mid: string; low: string; sea: string; sea2: string; sun: string; isle: string; isle2: string; cloud: string; veil: string }> = {
  day: { top: '#3f9be0', mid: '#8fd0f5', low: '#fdf0d8', sea: '#1e8fc4', sea2: '#1468ad', sun: '#fff6d8', isle: '#4f8f45', isle2: '#6aa95a', cloud: '#ffffff', veil: 'rgba(20,12,6,0.55)' },
  golden: { top: '#5a7fc7', mid: '#f3a37a', low: '#ffd38a', sea: '#3a86b0', sea2: '#1f5d8f', sun: '#ffd49a', isle: '#5a6a45', isle2: '#7a8a55', cloud: '#ffe4cc', veil: 'rgba(24,12,6,0.55)' },
  night: { top: '#070d24', mid: '#18214a', low: '#3b3358', sea: '#123459', sea2: '#0b2142', sun: '#e6ecff', isle: '#1d2b2a', isle2: '#263a36', cloud: '#7d87ad', veil: 'rgba(8,6,14,0.5)' },
};

function timeOfDay(): Tod {
  const h = new Date().getHours();
  return h >= 20 || h < 6 ? 'night' : (h >= 17 || h < 8) ? 'golden' : 'day';
}

const Cloud = ({ x, y, s, color, dur, delay, animated }: { x: number; y: number; s: number; color: string; dur: number; delay: number; animated: boolean }) => (
  <g style={animated ? { animation: `bb-cloud ${dur}s linear ${delay}s infinite` } : undefined}>
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <ellipse cx="0" cy="0" rx="46" ry="20" />
      <circle cx="-22" cy="-10" r="20" />
      <circle cx="6" cy="-20" r="26" />
      <circle cx="32" cy="-6" r="18" />
      <ellipse cx="0" cy="8" rx="50" ry="10" fill="#000" opacity="0.06" />
    </g>
  </g>
);

export default function SceneryBackdrop({ animated = true }: { animated?: boolean }) {
  const [tod, setTod] = useState<Tod>('day');
  useEffect(() => setTod(timeOfDay()), []);
  const p = PALETTE[tod];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg className="h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="bb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.top} /><stop offset="0.45" stopColor={p.mid} /><stop offset="0.62" stopColor={p.low} />
          </linearGradient>
          <linearGradient id="bb-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sea} /><stop offset="1" stopColor={p.sea2} />
          </linearGradient>
          <radialGradient id="bb-sun"><stop offset="0" stopColor={p.sun} /><stop offset="0.25" stopColor={p.sun} stopOpacity="0.9" /><stop offset="1" stopColor={p.sun} stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#bb-sky)" />
        {tod === 'night' && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 263) % 1600} cy={(i * 97) % 520} r={(i % 3) * 0.6 + 0.8} fill="#fff6e6" opacity={0.5 + (i % 4) * 0.12} />)}
        <circle cx="1180" cy="330" r="190" fill="url(#bb-sun)" />
        <circle cx="1180" cy="330" r="46" fill={p.sun} />
        <Cloud x={200} y={170} s={1.6} color={p.cloud} dur={140} delay={-20} animated={animated} />
        <Cloud x={720} y={120} s={1.1} color={p.cloud} dur={180} delay={-90} animated={animated} />
        <Cloud x={1350} y={210} s={1.3} color={p.cloud} dur={160} delay={-50} animated={animated} />
        <Cloud x={520} y={300} s={0.8} color={p.cloud} dur={200} delay={-130} animated={animated} />
        {/* Distant islands on the horizon */}
        <path d="M80 612c60-70 140-110 220-96s150 60 200 96Z" fill={p.isle} />
        <path d="M170 612c40-40 90-60 140-52s80 30 110 52Z" fill={p.isle2} />
        <path d="M1020 612c50-55 120-85 190-80 70 5 120 42 160 80Z" fill={p.isle} />
        <path d="M1260 612c30-90 70-150 120-160s70 60 90 160Z" fill={p.isle2} />
        <path d="M1356 470l14-20 14 22Z" fill="#ffffff" opacity="0.9" />
        <path d="M640 612c25-25 55-36 85-32s50 18 65 32Z" fill={p.isle2} />
        {/* Sea */}
        <rect y="610" width="1600" height="390" fill="url(#bb-sea)" />
        <rect y="610" width="1600" height="4" fill="#ffffff" opacity="0.35" />
        {[650, 700, 760, 830, 910].map((y, i) => (
          <path key={y} d={`M-200 ${y} ${Array.from({ length: 24 }, (_, k) => `q 50 ${-8 - i * 2} 100 0 t 100 0`).join(' ')}`}
            fill="none" stroke="#ffffff" strokeOpacity={0.16 + i * 0.03} strokeWidth={2 + i} strokeLinecap="round"
            style={animated ? { animation: `bb-waves ${14 + i * 3}s linear infinite` } : undefined} />
        ))}
        <ellipse cx="1180" cy="680" rx="160" ry="10" fill={p.sun} opacity="0.35" />
      </svg>
      {/* A soft dark veil so wood panels and text stay crisp on top. */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.1), ${p.veil} 55%, rgba(14,8,4,0.85))` }} />
    </div>
  );
}
