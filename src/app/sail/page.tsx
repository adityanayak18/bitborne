'use client';
/**
 * The optional voyage between islands. Steer the boat (drag, arrow keys or the big arrow
 * buttons), scoop up coins and dodge rocks. Halfway across, a friendly pirate asks three
 * picture riddles about patterns, order, loops and if/else. Nobody can fail: rocks and wrong
 * answers only cost a few coins, and you always reach the island. "Arrive now" skips it all.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Coin, Ship } from '@/components/icons';
import { LANGUAGES } from '@/game/content/catalog';
import { useProgress } from '@/game/progressStore';
import { useVillageTowns } from '@/game/village';
import { haptic } from '@/lib/haptics';

// ───────────── Riddles: plain words and pictures, no coding knowledge needed ─────────────

type Shape = 'circle' | 'square' | 'tri';
type Token = { c: string; s: Shape };
type Opt = string | Token[];
interface Riddle { q: string; show?: Token[]; options: Opt[]; answer: number; why: string }

const RED = '#e0483a', YEL = '#f2c230', GRN = '#5bbf4a', PUR = '#9a5bd6', ORA = '#f08a2c';
const tk = (c: string, s: Shape = 'circle'): Token => ({ c, s });

const RIDDLES: Riddle[] = [
  { q: 'What colour comes next?', show: [tk(RED), tk(YEL), tk(RED), tk(YEL), tk(RED)], options: [[tk(YEL)], [tk(RED)], [tk(GRN)]], answer: 0, why: 'Red, yellow, red, yellow… a pattern repeats itself.' },
  { q: 'Which colour comes next?', show: [tk(PUR), tk(PUR), tk(ORA), tk(PUR), tk(PUR), tk(ORA), tk(PUR)], options: [[tk(ORA)], [tk(PUR)], [tk(GRN)]], answer: 1, why: 'Purple, purple, orange is the bit that repeats.' },
  { q: 'Which shape comes next?', show: [tk(GRN), tk(GRN, 'square'), tk(GRN, 'tri'), tk(GRN), tk(GRN, 'square')], options: [[tk(GRN)], [tk(GRN, 'tri')], [tk(GRN, 'square')]], answer: 1, why: 'Circle, square, triangle, then it starts again.' },
  { q: 'Which one is the odd one out?', options: [[tk(ORA)], [tk(ORA)], [tk(ORA, 'square')], [tk(ORA)]], answer: 2, why: 'All the others are circles. Spotting what is different helps find bugs!' },
  { q: 'What number comes next?  2, 4, 6, 8, …', options: ['9', '10', '12'], answer: 1, why: 'Each number is 2 more than the one before.' },
  { q: 'Countdown for launch: 5, 4, 3, ?, 1. Which number is missing?', options: ['2', '6', '0'], answer: 0, why: 'Counting down, one less each time.' },
  { q: 'The parrot says “Ahoy!” 3 times. Then it does all that again, 2 times in total. How many “Ahoy!”s?', options: ['5', '6', '3'], answer: 1, why: '3 and 3 more makes 6. Doing something again and again is called a loop.' },
  { q: 'IF the flag is red, sail left. OTHERWISE sail right. The flag is green. Which way?', show: [tk(GRN, 'tri')], options: ['Left', 'Right', 'Stop'], answer: 1, why: 'The flag is not red, so we follow the OTHERWISE part. That is an if / else.' },
  { q: 'A robot crab walks 2 steps every turn. How many steps after 3 turns?', options: ['5', '6', '8'], answer: 1, why: '2 + 2 + 2 = 6.' },
  { q: 'The captain wants 4 coins in the chest. It has 2. How many more?', options: ['1', '2', '6'], answer: 1, why: '2 + 2 = 4. Working out what is missing is called debugging!' },
  { q: 'Making a sandwich: bread, cheese, bread. What goes first?', options: ['Cheese', 'Bread', 'A plate of soup'], answer: 1, why: 'Steps have to go in the right order. Programs work the same way.' },
  { q: 'IF it is raining, take a coat. It is sunny. Do you take a coat?', options: ['Yes', 'No'], answer: 1, why: 'It is not raining, so we skip that step.' },
];

const pickRiddles = () => [...RIDDLES].sort(() => Math.random() - 0.5).slice(0, 3);

function Tok({ t, size = 34 }: { t: Token; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden>
      {t.s === 'circle' && <circle cx="17" cy="17" r="13" fill={t.c} stroke="#2a1a0c" strokeWidth="3" />}
      {t.s === 'square' && <rect x="5" y="5" width="24" height="24" rx="4" fill={t.c} stroke="#2a1a0c" strokeWidth="3" />}
      {t.s === 'tri' && <path d="M17 4 L30 29 H4 Z" fill={t.c} stroke="#2a1a0c" strokeWidth="3" strokeLinejoin="round" />}
    </svg>
  );
}
const colourName: Record<string, string> = { [RED]: 'red', [YEL]: 'yellow', [GRN]: 'green', [PUR]: 'purple', [ORA]: 'orange' };
const tokLabel = (ts: Token[]) => ts.map(t => `${colourName[t.c]} ${t.s === 'tri' ? 'triangle' : t.s}`).join(', ');

function Pirate({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="56" r="34" fill="#f2c79a" stroke="#2a1a0c" strokeWidth="4" />
      <path d="M50 74 q-22 4 -26 -10 q14 6 26 4 q12 2 26 -4 q-4 14 -26 10z" fill="#5a3a22" stroke="#2a1a0c" strokeWidth="3" />
      <path d="M16 46 q4 -30 34 -30 q30 0 34 30 z" fill="#d8392b" stroke="#2a1a0c" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="36" cy="30" r="3.5" fill="#fff" /><circle cx="56" cy="26" r="3.5" fill="#fff" /><circle cx="70" cy="34" r="3.5" fill="#fff" />
      <path d="M82 40 l12 -4 l-4 12 z" fill="#d8392b" stroke="#2a1a0c" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="38" cy="54" r="5" fill="#2a1a0c" /><circle cx="39.5" cy="52.5" r="1.6" fill="#fff" />
      <ellipse cx="62" cy="54" rx="9" ry="8" fill="#2a1a0c" /><path d="M20 44 L71 50" stroke="#2a1a0c" strokeWidth="3" />
      <path d="M40 66 q10 8 20 0" fill="none" stroke="#2a1a0c" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="78" cy="66" r="5" fill="none" stroke="#f2c230" strokeWidth="3" />
    </svg>
  );
}

// ───────────── The voyage ─────────────

type Phase = 'intro' | 'sail' | 'pirate' | 'arrived';
interface Obj { kind: 'coin' | 'rock' | 'isle'; x: number; y: number; r: number; seed: number; gone?: boolean }
interface Pop { x: number; y: number; t: number; text: string; good: boolean }

const LENGTH = 38; // seconds of sailing
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function SailPage() {
  const router = useRouter();
  const addGold = useProgress(s => s.addGold);
  const takeGold = useProgress(s => s.takeGold);
  const setIsland = useProgress(s => s.setIsland);
  const towns = useVillageTowns();
  const [to, setTo] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [riddles, setRiddles] = useState<Riddle[]>([]);
  const [hud, setHud] = useState({ loot: 0, progress: 0 });
  const [rIdx, setRIdx] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [banked, setBanked] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<Phase>('intro');
  phaseRef.current = phase;
  const colorRef = useRef('#f2c230');
  const g = useRef({ x: 0.5, target: 0.5, keys: 0, dist: 0, objs: [] as Obj[], pops: [] as Pop[], spawn: 0.8, hit: 0, loot: 0, pirateDone: false, t: 0, drag: false });

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('to');
    setTo(LANGUAGES.some(l => l.id === id) ? id : 'python');
    setRiddles(pickRiddles());
  }, []);
  const town = towns.find(t => t.id === to);
  const lang = LANGUAGES.find(l => l.id === to);
  const isleName = town?.name ?? lang?.name ?? 'the island';
  useEffect(() => { if (town) colorRef.current = town.color; }, [town]);

  const arriveHome = () => { if (to) setIsland(to); haptic('success'); router.push(`/?isle=${to ?? ''}`); };
  const finish = () => {
    if (phaseRef.current === 'arrived') return;
    const loot = g.current.loot;
    addGold(loot); setBanked(loot); setPhase('arrived'); haptic('pop');
  };

  // Keyboard steering.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') g.current.keys = -1;
      if (e.key === 'ArrowRight' || e.key === 'd') g.current.keys = 1;
    };
    const up = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowLeft' || e.key === 'a') && g.current.keys < 0) g.current.keys = 0;
      if ((e.key === 'ArrowRight' || e.key === 'd') && g.current.keys > 0) g.current.keys = 0;
    };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  // The game loop: one canvas, painted every frame.
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    let raf = 0, last = performance.now(), hudT = 0;
    const font = getComputedStyle(document.documentElement).getPropertyValue('--font-game').trim() || 'system-ui';
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * d; cv.height = window.innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize(); window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const W = window.innerWidth, H = window.innerHeight, s = g.current;
      const lane = Math.min(W - 24, 560), left = (W - lane) / 2;
      const speed = clamp(H * 0.4, 220, 380);
      const boatY = H * 0.76;
      const running = phaseRef.current === 'sail';
      const cruising = running || phaseRef.current === 'intro';
      s.t += dt;
      if (s.hit > 0) s.hit -= dt;

      if (running) {
        if (s.keys) s.target = clamp(s.target + s.keys * dt * 1.2, 0.06, 0.94);
        s.dist += dt;
        s.spawn -= dt;
        if (s.spawn <= 0 && s.dist < LENGTH - 4) {
          s.spawn = 0.5 + Math.random() * 0.45;
          const x = 0.1 + Math.random() * 0.8;
          if (Math.random() < 0.62) {
            const n = Math.random() < 0.35 ? 3 : 1;
            for (let i = 0; i < n; i++) s.objs.push({ kind: 'coin', x, y: -30 - i * 46, r: 13, seed: Math.random() });
          } else s.objs.push({ kind: 'rock', x, y: -40, r: 18 + Math.random() * 12, seed: Math.random() });
          if (Math.random() < 0.3) s.objs.push({ kind: 'isle', x: Math.random() < 0.5 ? -0.45 : 1.45, y: -120, r: 50 + Math.random() * 40, seed: Math.random() });
        }
        for (const o of s.objs) o.y += speed * dt;
        const bx = left + s.x * lane;
        for (const o of s.objs) {
          if (o.gone || o.kind === 'isle') continue;
          const d = Math.hypot(left + o.x * lane - bx, o.y - boatY);
          if (o.kind === 'coin' && d < 34) {
            o.gone = true; s.loot += 1;
            s.pops.push({ x: bx, y: boatY - 40, t: 0, text: '+1', good: true });
            haptic('tap');
          } else if (o.kind === 'rock' && d < o.r + 16) {
            o.gone = true; s.hit = 0.6;
            if (s.loot > 0) { s.loot -= 1; s.pops.push({ x: bx, y: boatY - 40, t: 0, text: '-1', good: false }); }
            haptic('warning');
          }
        }
        s.objs = s.objs.filter(o => o.y < H + 200 && !(o.gone && o.kind === 'coin'));
        if (!s.pirateDone && s.dist > LENGTH * 0.5) { s.pirateDone = true; s.keys = 0; s.objs = s.objs.filter(o => o.kind === 'isle'); setPhase('pirate'); haptic('pop'); }
        if (s.dist >= LENGTH) finish();
      }
      s.x += (s.target - s.x) * Math.min(1, dt * 8);

      // ── Paint ──
      const scroll = s.dist * speed + (cruising ? s.t * 18 : s.t * 6);
      const sea = ctx.createLinearGradient(0, 0, 0, H);
      sea.addColorStop(0, '#2aa5d6'); sea.addColorStop(1, '#13709f');
      ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);

      // Wave dashes that scroll past.
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      const row = 64, base = Math.floor(scroll / row);
      for (let i = -1; i < H / row + 1; i++) {
        const n = base - i, y = (scroll % row) + i * row;
        for (let k = 0; k < 4; k++) {
          const h = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453;
          const fx = h - Math.floor(h);
          const x = fx * W, wob = Math.sin(s.t * 2 + n + k) * 3;
          ctx.beginPath(); ctx.moveTo(x - 14, y + wob); ctx.quadraticCurveTo(x, y - 6 + wob, x + 14, y + wob); ctx.stroke();
        }
      }

      // Destination island rising over the horizon near the end.
      const prog = s.dist / LENGTH;
      if (prog > 0.78) {
        const k = clamp((prog - 0.78) / 0.22, 0, 1);
        const cx = W / 2, cy = -160 + k * (H * 0.3 + 160), R = Math.min(W * 0.42, 260);
        drawIsland(ctx, cx, cy, R, colorRef.current, 7);
      }

      for (const o of s.objs) {
        const x = left + o.x * lane;
        if (o.kind === 'isle') drawIsland(ctx, x, o.y, o.r, null, o.seed * 100);
      }
      for (const o of s.objs) {
        if (o.gone && o.kind !== 'rock') continue;
        const x = left + o.x * lane;
        if (o.kind === 'coin') drawCoin(ctx, x, o.y + Math.sin(s.t * 4 + o.seed * 6) * 3, o.r, s.t + o.seed * 3);
        if (o.kind === 'rock' && !o.gone) drawRock(ctx, x, o.y, o.r, o.seed, s.t);
      }

      if (phaseRef.current === 'pirate') drawPirateShip(ctx, W / 2, H * 0.3, s.t);

      const bx = left + s.x * lane;
      const shake = s.hit > 0 ? Math.sin(s.t * 60) * 4 * s.hit : 0;
      drawBoat(ctx, bx + shake, boatY, (s.target - s.x) * 1.4, colorRef.current, s.t, s.hit > 0);

      for (const p of s.pops) {
        p.t += dt;
        ctx.globalAlpha = clamp(1 - p.t / 0.8, 0, 1);
        ctx.font = `28px ${font}`; ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = '#2a1a0c'; ctx.strokeText(p.text, p.x, p.y - p.t * 60);
        ctx.fillStyle = p.good ? '#ffd84a' : '#ff7a6a'; ctx.fillText(p.text, p.x, p.y - p.t * 60);
        ctx.globalAlpha = 1;
      }
      s.pops = s.pops.filter(p => p.t < 0.8);

      hudT += dt;
      if (hudT > 0.1) { hudT = 0; setHud({ loot: s.loot, progress: clamp(s.dist / LENGTH, 0, 1) }); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
    // finish/setPhase are stable enough for the loop; the loop reads live values through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drag steering.
  const steerTo = (clientX: number) => {
    const W = window.innerWidth, lane = Math.min(W - 24, 560), left = (W - lane) / 2;
    g.current.target = clamp((clientX - left) / lane, 0.06, 0.94);
  };

  const r = riddles[rIdx];
  const answer = (i: number) => {
    if (answered !== null || !r) return;
    setAnswered(i);
    if (i === r.answer) { setRight(n => n + 1); g.current.loot += 5; haptic('success'); }
    else {
      const fromLoot = Math.min(g.current.loot, 3);
      g.current.loot -= fromLoot;
      if (fromLoot < 3) takeGold(3 - fromLoot);
      haptic('warning');
    }
  };
  const nextRiddle = () => {
    setAnswered(null);
    if (rIdx + 1 < riddles.length) setRIdx(rIdx + 1);
    else setPhase('sail');
  };

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#13709f]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={e => { g.current.drag = true; steerTo(e.clientX); }}
        onPointerMove={e => { if (g.current.drag || e.pointerType === 'mouse') steerTo(e.clientX); }}
        onPointerUp={() => { g.current.drag = false; }} onPointerLeave={() => { g.current.drag = false; }} />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5">
        <div className="hud-chip pointer-events-auto"><Coin size={24} /><span className="font-game text-lg">{hud.loot}</span></div>
        <div className="parchment order-last mx-auto flex w-full max-w-md items-center gap-2 px-3 py-2 sm:order-none sm:w-auto sm:flex-1">
          <Ship size={22} />
          <div className="relative h-3 flex-1 rounded-full border-2 border-[#3b2614] bg-[#e5c992]">
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${hud.progress * 100}%`, background: town?.color ?? '#f2c230' }} />
          </div>
          <span className="font-game truncate text-sm">{isleName}</span>
        </div>
        {phase !== 'arrived' && (
          <button onClick={() => (phase === 'intro' ? arriveHome() : finish())} className="btn-quest btn-ghost pointer-events-auto ml-auto !w-auto !px-3 !py-2 !text-sm sm:ml-0">Arrive now</button>
        )}
      </div>

      {/* Big steering buttons for small hands */}
      {phase === 'sail' && (
        <div className="absolute inset-x-0 bottom-0 flex justify-between p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {([-1, 1] as const).map(dir => (
            <button key={dir} aria-label={dir < 0 ? 'Steer left' : 'Steer right'}
              onPointerDown={e => { e.preventDefault(); g.current.keys = dir; }}
              onPointerUp={() => { g.current.keys = 0; }} onPointerLeave={() => { g.current.keys = 0; }} onContextMenu={e => e.preventDefault()}
              className="font-game grid h-20 w-20 place-items-center rounded-2xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#f6e8c8] to-[#d9b77a] text-4xl text-[#2a1a0c] shadow-[0_5px_0_#140b05] active:translate-y-1 active:shadow-[0_1px_0_#140b05]">
              {dir < 0 ? '◀' : '▶'}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 30 }}
            className="absolute inset-0 grid place-items-center p-4">
            <div className="parchment relative w-full max-w-md p-6 pt-8 text-center">
              <span className="ribbon absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">Voyage</span>
              <h1 className="text-3xl leading-tight">Sail to {isleName}</h1>
              <ul className="mt-4 grid gap-2 text-left text-sm">
                <li className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#3b2614]/40 bg-white/40 text-xl">◀▶</span>Steer with the arrow buttons, the arrow keys, or by dragging.</li>
                <li className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#3b2614]/40 bg-white/40"><Coin size={26} /></span>Scoop up coins. Bump a rock and you drop one.</li>
                <li className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#3b2614]/40 bg-white/40"><Pirate size={34} /></span>A pirate may stop you with riddles. Answer well to win gold.</li>
              </ul>
              <div className="mt-5 flex flex-col gap-2">
                <button onClick={() => { setPhase('sail'); haptic('tap'); }} className="btn-quest btn-pink"><Ship size={26} /> Set sail</button>
                <button onClick={arriveHome} className="btn-quest btn-ghost !text-sm">Skip the trip, go straight there</button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'pirate' && r && (
          <motion.div key={`pirate-${rIdx}`} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
            className="absolute inset-x-0 bottom-0 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="parchment relative w-full max-w-lg p-5" role="dialog" aria-label="Pirate riddle">
              <div className="flex items-start gap-3">
                <div className="shrink-0"><Pirate size={84} /></div>
                <div className="min-w-0">
                  <p className="font-game text-sm uppercase tracking-widest text-[#8e2a1d]">Captain Patch · riddle {rIdx + 1} of {riddles.length}</p>
                  <p className="font-game mt-1 text-xl leading-snug">{r.q}</p>
                </div>
              </div>
              {r.show && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-xl bg-white/40 p-2" aria-label={tokLabel(r.show)}>
                  {r.show.map((t, i) => <Tok key={i} t={t} />)}
                  {r.q.includes('next') && <span className="font-game grid h-[34px] w-[34px] place-items-center rounded-lg border-2 border-dashed border-[#3b2614] text-xl">?</span>}
                </div>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
                {r.options.map((o, i) => {
                  const state = answered === null ? '' : i === r.answer ? 'ring-4 ring-[#5bbf4a]' : i === answered ? 'ring-4 ring-[#e0483a] opacity-80' : 'opacity-50';
                  return (
                    <button key={i} onClick={() => answer(i)} disabled={answered !== null}
                      aria-label={typeof o === 'string' ? o : tokLabel(o)}
                      className={`font-game grid min-h-16 place-items-center rounded-xl border-[3px] border-[#140b05] bg-gradient-to-b from-[#fff6df] to-[#e8cf9c] px-3 py-2 text-2xl text-[#2a1a0c] shadow-[0_4px_0_#140b05] transition active:translate-y-1 ${state}`}>
                      {typeof o === 'string' ? o : <span className="flex gap-1">{o.map((t, k) => <Tok key={k} t={t} size={40} />)}</span>}
                    </button>
                  );
                })}
              </div>
              {answered !== null && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-3">
                  <p className="min-w-0 flex-1 text-sm">
                    <span className="font-game text-base">{answered === r.answer ? 'Arr, clever! +5 coins. ' : 'Ha! I’ll take 3 coins. '}</span>{r.why}
                  </p>
                  <button onClick={nextRiddle} className="btn-quest btn-tang !w-auto shrink-0 !px-5 !text-sm">{rIdx + 1 < riddles.length ? 'Next' : 'Sail on'}</button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'arrived' && (
          <motion.div key="arrived" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 grid place-items-center bg-black/20 p-4">
            <div className="parchment relative w-full max-w-sm p-6 pt-8 text-center">
              <span className="ribbon absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">Land ho!</span>
              <h1 className="text-3xl leading-tight">You reached {isleName}</h1>
              <div className="mt-4 flex justify-center gap-3">
                <div className="rounded-xl border-2 border-[#3b2614]/30 bg-white/40 px-4 py-2"><p className="font-game flex items-center justify-center gap-1 text-2xl"><Coin size={26} />{banked}</p><p className="ink-soft text-xs">coins saved</p></div>
                {riddles.length > 0 && g.current.pirateDone && <div className="rounded-xl border-2 border-[#3b2614]/30 bg-white/40 px-4 py-2"><p className="font-game text-2xl">{right}/{riddles.length}</p><p className="ink-soft text-xs">riddles</p></div>}
              </div>
              <button onClick={arriveHome} className="btn-quest btn-pink mt-5">Step ashore</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ───────────── Painting helpers ─────────────

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number) {
  const squash = Math.abs(Math.cos(t * 2.4)) * 0.6 + 0.4;
  ctx.save(); ctx.translate(x, y); ctx.scale(squash, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(3, r + 4, r, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a417'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.35, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, t: number) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 4, r + 8 + Math.sin(t * 3 + seed * 9) * 2, (r + 8) * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
  const pts = 9;
  const path = (scale: number) => {
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2, k = 0.78 + 0.22 * Math.abs(Math.sin(seed * 40 + i * 2.3));
      const px = Math.cos(a) * r * k * scale, py = Math.sin(a) * r * k * 0.8 * scale;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  ctx.fillStyle = '#6c6a66'; ctx.strokeStyle = '#2a1a0c'; path(1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9a968e'; ctx.save(); ctx.translate(-r * 0.15, -r * 0.2); path(0.6); ctx.fill(); ctx.restore();
  ctx.restore();
}

function drawIsland(ctx: CanvasRenderingContext2D, x: number, y: number, R: number, flag: string | null, seed: number) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0, 6, R * 1.12, R * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0d9a0'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6dbb45'; ctx.beginPath(); ctx.ellipse(0, -R * 0.06, R * 0.8, R * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = seed + i * 1.7, tx = Math.cos(a) * R * 0.5, ty = Math.sin(a * 1.3) * R * 0.2 - R * 0.06, tr = R * (0.09 + 0.04 * Math.abs(Math.sin(a * 3)));
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(tx + 4, ty + tr * 0.7, tr, tr * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? '#3f8f3a' : '#4ea43e'; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (flag) {
    ctx.fillStyle = '#c9a36a'; ctx.fillRect(-R * 0.18, -R * 0.2, R * 0.36, R * 0.24); ctx.strokeRect(-R * 0.18, -R * 0.2, R * 0.36, R * 0.24);
    ctx.fillStyle = '#b8452f'; ctx.beginPath(); ctx.moveTo(-R * 0.24, -R * 0.2); ctx.lineTo(0, -R * 0.38); ctx.lineTo(R * 0.24, -R * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -R * 0.38); ctx.lineTo(0, -R * 0.62); ctx.stroke();
    ctx.fillStyle = flag; ctx.beginPath(); ctx.moveTo(0, -R * 0.62); ctx.lineTo(R * 0.18, -R * 0.55); ctx.lineTo(0, -R * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawBoat(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number, sail: string, t: number, hurt: boolean) {
  ctx.save(); ctx.translate(x, y);
  // Wake
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const o = ((t * 60 + i * 22) % 66);
    ctx.globalAlpha = 1 - o / 66;
    ctx.beginPath(); ctx.moveTo(-14 - o * 0.4, 30 + o); ctx.lineTo(-8, 32 + o * 0.4); ctx.moveTo(14 + o * 0.4, 30 + o); ctx.lineTo(8, 32 + o * 0.4); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.rotate(clamp(tilt, -0.35, 0.35));
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(5, 8, 22, 40, 0, 0, Math.PI * 2); ctx.fill();
  // Hull, seen from above: pointed bow at the top.
  ctx.fillStyle = hurt ? '#c0553a' : '#9a5a2c'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(24, -18, 20, 26); ctx.quadraticCurveTo(0, 38, -20, 26); ctx.quadraticCurveTo(-24, -18, 0, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c98a4e'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(16, -14, 13, 20); ctx.quadraticCurveTo(0, 28, -13, 20); ctx.quadraticCurveTo(-16, -14, 0, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(42,26,12,0.35)'; ctx.lineWidth = 2;
  for (const py of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(-14, py); ctx.lineTo(14, py); ctx.stroke(); }
  // Sail, billowing
  const billow = Math.sin(t * 3) * 2;
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(0, -22 - billow, 26, -6); ctx.lineTo(24, 2); ctx.quadraticCurveTo(0, -12 - billow, -24, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = sail; ctx.beginPath(); ctx.moveTo(-8, -14 - billow * 0.5); ctx.lineTo(8, -14 - billow * 0.5); ctx.lineTo(8, -3 - billow * 0.5); ctx.lineTo(-8, -3 - billow * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(0, -4, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawPirateShip(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.6) * 4); ctx.rotate(Math.PI);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(-6, -8, 34, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c18'; ctx.strokeStyle = '#140b05'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -66); ctx.quadraticCurveTo(36, -26, 30, 40); ctx.quadraticCurveTo(0, 56, -30, 40); ctx.quadraticCurveTo(-36, -26, 0, -66); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(24, -20, 20, 32); ctx.quadraticCurveTo(0, 42, -20, 32); ctx.quadraticCurveTo(-24, -20, 0, -52); ctx.closePath(); ctx.fill();
  for (const sy of [-22, 14]) {
    ctx.fillStyle = '#26221f'; ctx.strokeStyle = '#140b05'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, sy); ctx.quadraticCurveTo(0, sy - 18, 40, sy); ctx.lineTo(38, sy + 9); ctx.quadraticCurveTo(0, sy - 8, -38, sy + 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.rotate(Math.PI);
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(0, 18, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26221f'; ctx.beginPath(); ctx.arc(-2, 17, 1.4, 0, Math.PI * 2); ctx.arc(2, 17, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
