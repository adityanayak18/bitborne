'use client';
/**
 * The sea chart while sailing, the way battle-royale games show it:
 *   - a compass bar along the top that slides as the boat turns, with the islands, the harbour
 *     and your destination marked on it at their real bearings, so you see what lies ahead;
 *   - a minimap in the corner, north up, with the boat in the middle as an arrow, a cone for
 *     where it's pointing, nearby islands, pirate ships close enough to spot, and the course
 *     you tapped. Tap the minimap to zoom out to the whole archipelago and back.
 *
 * Boat and pirate positions change every frame (in `live` and `traffic`), so this redraws on
 * its own timer instead of through React state.
 */
import { useEffect, useState } from 'react';
import { bearingOf, boatBearing, chart, live, traffic, useVoyage, wars, type ChartMark } from '@/game/voyage';

const DEG = 180 / Math.PI;
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const norm = (d: number) => ((d % 360) + 360) % 360;
/** -180..180: how far `d` is to the right (+) or left (-) of straight ahead. */
const rel = (d: number) => ((d + 540) % 360) - 180;
const pointOf = (d: number) => POINTS[Math.round(norm(d) / 45) % 8];

const NEAR = 260;    // metres from the boat to the minimap's edge, close up
const FAR = 760;     // the whole archipelago
const SPOT = 300;    // pirate ships show up on the minimap within this distance

/**
 * One shared clock for the compass and the minimap: a single animation-frame loop, about 20
 * ticks a second, that both redraw on together (instead of a loop each).
 */
const clock = { n: 0, last: 0, raf: 0, subs: new Set<(n: number) => void>() };
function useTicker() {
  const [n, setN] = useState(clock.n);
  useEffect(() => {
    clock.subs.add(setN);
    if (clock.subs.size === 1) {
      const loop = (t: number) => {
        if (t - clock.last > 50) { clock.last = t; clock.n = (clock.n + 1) % 1e6; clock.subs.forEach(f => f(clock.n)); }
        clock.raf = requestAnimationFrame(loop);
      };
      clock.raf = requestAnimationFrame(loop);
    }
    return () => { clock.subs.delete(setN); if (!clock.subs.size) cancelAnimationFrame(clock.raf); };
  }, []);
  return n;
}

interface Seen { mark: ChartMark; dist: number; bearing: number; turn: number }

/** Where everything on the chart lies from the ship, worked out once per tick however many parts of the chart ask. */
let seenAt = -1, seenNow: Seen[] = [];
function sighted(tick: number): Seen[] {
  if (tick === seenAt) return seenNow;
  seenAt = tick;
  return (seenNow = measure());
}

function measure(): Seen[] {
  const b = live.boat, heading = norm(boatBearing(b.heading) * DEG);
  return chart.marks.map(mark => {
    const dx = mark.x - b.x, dz = mark.z - b.z;
    const bearing = norm(bearingOf(dx, dz) * DEG);
    return { mark, dist: Math.max(0, Math.hypot(dx, dz) - mark.r), bearing, turn: rel(bearing - heading) };
  });
}

const metres = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

function Compass({ heading, seen, dest }: { heading: number; seen: Seen[]; dest: string | null }) {
  const PX = 2.2; // svg units per degree; the bar shows 90° to each side
  const ticks: number[] = [];
  for (let d = Math.ceil((heading - 90) / 5) * 5; d <= heading + 90; d += 5) ticks.push(d);
  // Destination first, then the nearest: a label that would overlap one already placed shows just its pin.
  const marks = seen.filter(s => Math.abs(s.turn) <= 88 && (s.mark.kind !== 'cove' || s.dist < 400))
    .sort((a, z) => Number(z.mark.id === dest) - Number(a.mark.id === dest) || a.dist - z.dist);
  const placed: number[] = [];
  const labelled = new Set(marks.filter(s => {
    const x = s.turn * PX;
    if (placed.some(p => Math.abs(p - x) < 46)) return false;
    placed.push(x); return true;
  }).map(s => s.mark.id));
  return (
    <div className="pointer-events-none w-[min(400px,calc(100vw-22rem))] lg:w-[400px]" aria-hidden>
      <svg viewBox="-200 0 400 58" className="w-full drop-shadow-[0_3px_0_#000]">
        <defs>
          <linearGradient id="bb-compass-fade" x1="0" x2="1">
            <stop offset="0" stopColor="#24160c" stopOpacity="0" /><stop offset="0.12" stopColor="#24160c" stopOpacity="0.92" />
            <stop offset="0.88" stopColor="#24160c" stopOpacity="0.92" /><stop offset="1" stopColor="#24160c" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="-200" y="6" width="400" height="32" rx="8" fill="url(#bb-compass-fade)" />
        {ticks.map(d => {
          const x = (d - heading) * PX, n = norm(d), big = n % 45 === 0, mid = n % 15 === 0;
          return (
            <g key={d} transform={`translate(${x.toFixed(1)} 0)`} opacity={1 - Math.abs(x) / 230}>
              <line y1="6" y2={big ? 15 : mid ? 12 : 9} stroke="#f6e2b0" strokeWidth={big ? 2 : 1} />
              {big ? <text y="31" textAnchor="middle" fontSize="14" fontWeight="800" fill={n === 0 ? '#ff7a59' : '#fff3dc'} fontFamily="var(--font-game)">{POINTS[n / 45]}</text>
                : mid ? <text y="29" textAnchor="middle" fontSize="10" fill="#e5c992">{n}</text> : null}
            </g>
          );
        })}
        {marks.map(s => {
          const x = s.turn * PX, isDest = s.mark.id === dest;
          return (
            <g key={s.mark.id} transform={`translate(${x.toFixed(1)} 0)`}>
              <path d="M0 38 l-5.5 -7 h11 z" fill={isDest ? '#ffd23f' : s.mark.kind === 'cove' ? '#e0483a' : s.mark.color} stroke="#140b05" strokeWidth="1" />
              {labelled.has(s.mark.id) && <text y="51" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isDest ? '#ffd23f' : '#fff3dc'} stroke="#140b05" strokeWidth="2.4" paintOrder="stroke">
                {s.mark.kind === 'cove' ? '☠' : s.mark.short} {metres(s.dist)}
              </text>}
            </g>
          );
        })}
        {/* Straight ahead. */}
        <path d="M0 9 l-5 -8 h10 z" fill="#b8f03a" stroke="#140b05" strokeWidth="1" />
      </svg>
    </div>
  );
}

function Minimap({ heading, view, seen, dest, far, onZoom }: { heading: number; view: number; seen: Seen[]; dest: string | null; far: boolean; onZoom: () => void }) {
  const b = live.boat, range = far ? FAR : NEAR, k = 92 / range;
  const at = (x: number, z: number) => [(x - b.x) * k, (z - b.z) * k] as const;
  const dir = (deg: number, r: number) => [Math.sin(deg / DEG) * r, -Math.cos(deg / DEG) * r] as const;
  const ships = Object.entries(traffic).filter(([key, t]) => (key.startsWith('pirate') ? Math.hypot(t.x - b.x, t.z - b.z) < SPOT : true));
  const target = dest ? seen.find(s => s.mark.id === dest) : null;
  const [cl, cr] = [dir(heading - 32, 70), dir(heading + 32, 70)];
  return (
    <button onClick={onZoom} aria-label={far ? 'Sea map: showing all islands. Tap to zoom in.' : 'Sea map: showing nearby. Tap to see all islands.'}
      className="panel pointer-events-auto block rounded-full p-1.5 sm:p-2">
      <svg viewBox="-100 -100 200 200" className="h-[5.5rem] w-[5.5rem] sm:h-32 sm:w-32 lg:h-36 lg:w-36">
        <defs><clipPath id="bb-sea-clip"><circle r="94" /></clipPath></defs>
        <circle r="96" fill="#1f86b8" stroke="#140b05" strokeWidth="3" />
        {/* Turned with the camera (like Free Fire's minimap): up on the map is up on the screen. */}
        <g transform={`rotate(${(-view).toFixed(1)})`}>
        <g clipPath="url(#bb-sea-clip)">
          {[0.33, 0.66].map(f => <circle key={f} r={94 * f} fill="none" stroke="#9fe3f5" strokeWidth="0.6" opacity="0.35" />)}
          <line x1="-94" x2="94" stroke="#9fe3f5" strokeWidth="0.5" opacity="0.25" /><line y1="-94" y2="94" stroke="#9fe3f5" strokeWidth="0.5" opacity="0.25" />
          {seen.map(({ mark: m }) => {
            const [x, y] = at(m.x, m.z), r = Math.max(m.r * k, m.kind === 'cove' ? 3 : 4);
            if (Math.hypot(x, y) - r > 100) return null;
            const isDest = m.id === dest;
            return (
              <g key={m.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <circle r={r + 1.5} fill="#e8d29a" />
                <circle r={r} fill={m.kind === 'cove' ? '#5b5650' : m.kind === 'hub' ? '#a7d65f' : '#7fbf55'} />
                {isDest && <circle r={r + 5} fill="none" stroke="#ffd23f" strokeWidth="2" strokeDasharray="4 3" />}
                <g transform={`rotate(${view.toFixed(1)}) translate(0 ${far ? 0 : Math.min(r * 0.35, 12)})`}>
                  <circle r={far ? 5 : 7} fill={m.kind === 'cove' ? '#1d1a18' : m.color} stroke="#140b05" strokeWidth="1.2" />
                  <text y={far ? 2 : 2.8} textAnchor="middle" fontSize={far ? 5.5 : 7.5} fontWeight="800" fill={m.kind === 'cove' ? '#f4efe4' : '#140b05'}>{m.kind === 'cove' ? '☠' : m.short}</text>
                </g>
              </g>
            );
          })}
          {b.wx !== null && b.wz !== null && (() => {
            const [x, y] = at(b.wx, b.wz);
            return <g><line x1="0" y1="0" x2={x} y2={y} stroke="#fff3dc" strokeWidth="1.4" strokeDasharray="3 3" /><circle cx={x} cy={y} r="3" fill="#ffd23f" stroke="#140b05" strokeWidth="1" /></g>;
          })()}
          {ships.map(([key, t]) => {
            const [x, y] = at(t.x, t.z);
            return key.startsWith('pirate')
              ? <circle key={key} cx={x} cy={y} r="3.6" fill="#e0483a" stroke="#140b05" strokeWidth="1.2"><animate attributeName="r" values="3.2;4.6;3.2" dur="0.9s" repeatCount="indefinite" /></circle>
              : <circle key={key} cx={x} cy={y} r="1.8" fill="#fff3dc" opacity="0.8" />;
          })}
          {/* Pirate wars: a flashing cross where two coves' ships are fighting. */}
          {wars.map((w, k) => {
            const [x, y] = at(w.x, w.z);
            if (Math.hypot(x, y) > 92) return null;
            return (
              <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <circle r="6.5" fill="#2a1d12" stroke="#ffd23f" strokeWidth="1.4"><animate attributeName="r" values="5.5;7.5;5.5" dur="0.7s" repeatCount="indefinite" /></circle>
                <path d="M-3.2 -3.2 L3.2 3.2 M3.2 -3.2 L-3.2 3.2" stroke="#ffd23f" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            );
          })}
          {/* Where the boat is pointing. */}
          <path d={`M0 0 L${cl[0].toFixed(1)} ${cl[1].toFixed(1)} A70 70 0 0 1 ${cr[0].toFixed(1)} ${cr[1].toFixed(1)} Z`} fill="#b8f03a" opacity="0.22" />
        </g>
        {/* A destination off the edge of the map: an arrow on the rim pointing at it. */}
        {target && (() => {
          const [x, y] = at(target.mark.x, target.mark.z);
          if (Math.hypot(x, y) < 88) return null;
          const [ex, ey] = dir(target.bearing, 86);
          return <path d="M0 -6 L5 4 L-5 4 Z" transform={`translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${target.bearing.toFixed(0)})`} fill="#ffd23f" stroke="#140b05" strokeWidth="1.2" />;
        })()}
        </g>
        <g transform={`rotate(${(heading - view).toFixed(1)})`}>
          <path d="M0 -9 L6.5 7 L0 3.5 L-6.5 7 Z" fill="#fff3dc" stroke="#140b05" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        <g fontFamily="var(--font-game)" fontWeight="800" textAnchor="middle" stroke="#140b05" strokeWidth="2.6" paintOrder="stroke">
          {['N', 'E', 'S', 'W'].map((p, i) => {
            const [x, y] = dir(i * 90 - view, 82);
            return <text key={p} x={x.toFixed(1)} y={(y + 4).toFixed(1)} fontSize={p === 'N' ? 13 : 10} fill={p === 'N' ? '#ff7a59' : '#fff3dc'}>{p}</text>;
          })}
        </g>
      </svg>
    </button>
  );
}

/** What's ahead, and which way to turn for the destination, in words. */
function Ahead({ heading, seen, dest }: { heading: number; seen: Seen[]; dest: string | null }) {
  const target = dest ? seen.find(s => s.mark.id === dest) : null;
  const ahead = seen.filter(s => s.mark.kind !== 'cove' && Math.abs(s.turn) < 25 && s.dist < 900).sort((a, z) => a.dist - z.dist)[0];
  const cove = seen.find(s => s.mark.kind === 'cove' && Math.abs(s.turn) < 30 && s.dist < 220);
  const way = (t: number) => (Math.abs(t) < 12 ? 'straight ahead' : Math.abs(t) > 150 ? 'behind you' : t < 0 ? 'to your left' : 'to your right');
  return (
    <div className="hud-chip pointer-events-none max-w-[calc(100vw-1.5rem)] !px-3 !py-1 text-center text-xs sm:text-sm">
      <span className="text-[#b8f03a]">{String(Math.round(heading) % 360).padStart(3, '0')}° {pointOf(heading)}</span>
      <span className="mx-1.5 opacity-50">·</span>
      {cove ? <span className="text-[#ff9a7a]">☠ {cove.mark.name} ahead: pirates!</span>
        : target ? <span>{target.mark.name}: {metres(target.dist)}, {way(target.turn)}</span>
        : ahead ? <span>Ahead: {ahead.mark.name} · {metres(ahead.dist)}</span>
        : <span>Open sea ahead</span>}
    </div>
  );
}

/** The compass bar (not on phones, where the minimap does its job) and, under it, the heading and what's ahead. */
export function SeaCompass() {
  const tick = useTicker();
  const dest = useVoyage(s => s.dest);
  if (!chart.marks.length) return null;
  const heading = norm(boatBearing(live.boat.heading) * DEG), seen = sighted(tick);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="max-sm:hidden"><Compass heading={heading} seen={seen} dest={dest} /></div>
      <Ahead heading={heading} seen={seen} dest={dest} />
    </div>
  );
}

export function SeaMinimap() {
  const tick = useTicker();
  const dest = useVoyage(s => s.dest);
  const [far, setFar] = useState(false);
  if (!chart.marks.length) return null;
  const heading = norm(boatBearing(live.boat.heading) * DEG), view = norm(live.cam.bearing * DEG);
  return <Minimap heading={heading} view={view} seen={sighted(tick)} dest={dest} far={far} onZoom={() => setFar(f => !f)} />;
}
