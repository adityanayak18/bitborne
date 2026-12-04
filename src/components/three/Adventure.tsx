'use client';
/**
 * The playable layer of the archipelago:
 *   - the hero (named after the player) who walks around their island when you tap the ground
 *   - the player's boat, moored at the island's dock, sailed freely across the real sea
 *   - pirate coves out in the open water, whose ships patrol, go hunting and chase you
 *
 * Positions live in `live` (src/game/voyage.ts) and are moved every frame here; React only
 * hears about phase changes (reached the dock, caught by pirates, reached an island).
 */
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Skull } from '@/components/icons';
import { useProgress } from '@/game/progressStore';
import { hasOwnHead, resolveWearing, shopItem, type Look } from '@/game/shop';
import { input, live, traffic, useVoyage } from '@/game/voyage';
import { boat } from './kit';
import { Label } from './Label';
import Person, { type Pose } from './Person';
import { COVES, dockOf, HUB_ISLE, type Isle, MAP_BOUND, shoreAt, shoreDist } from './world';

export interface AdventureProps {
  isles: Isle[];               // the language islands
  home: string;                // the island the hero is on
  name: string;                // the hero's name (the player's nickname)
  color: string;               // the hero's shirt (the player's accent)
  painted: THREE.Material;     // the shared vertex-coloured material
  onBoat: () => void;          // tapped the boat while just walking around
  /** Where the hero lives on the home island (their district), so they're on screen with the houses. */
  base?: { x: number; z: number; faceX?: number; faceZ?: number };
  /** The roads from the hero's home spot to the pier, as waypoints (used when walking to the boat). */
  route?: { x: number; z: number }[];
  /** Things on the home island the hero cannot walk through (houses, the well, the windmill...). */
  blocks?: { x: number; z: number; r: number }[];
}

const WALK = 4.6;       // hero walking speed, metres per second (1 unit = 1 m)
const RUN = 2.2;        // holding Shift (or a long walk) breaks into a run: this many times faster

/** A walk along the village roads, queued point by point (the way to the boat, so the hero never cuts through houses). */
const walkQueue: { x: number; z: number }[] = [];
const SAIL = 44;       // boat top speed
const PIRATE_PATROL = 18;
const PIRATE_CHASE = 33;
const SPOT = 90;       // pirates notice you within this distance
const LOSE = 160;       // and give up beyond this one
const CATCH = 8;
const SHIP = 5.5;      // pirate ships are big: this many times the player's boat

const dirOf = (h: number) => new THREE.Vector3(Math.cos(h), 0, -Math.sin(h));
const headingTo = (dx: number, dz: number) => Math.atan2(-dz, dx);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export default function Adventure({ isles, home, name, color, painted, onBoat, base, blocks, route }: AdventureProps) {
  const phase = useVoyage(s => s.phase);
  const homeIsle = isles.find(i => i.id === home) ?? isles[0];
  const dock = useMemo(() => (homeIsle ? dockOf(homeIsle) : null), [homeIsle]);
  const solids = useMemo(() => [...isles, HUB_ISLE, ...COVES], [isles]);

  // Arriving on an island (by boat or by "Go now"): put the hero ashore and moor the boat.
  const lastHome = useRef<string | null>(null);
  useEffect(() => {
    if (!homeIsle || !dock) return;
    const cameByBoat = live.hero.aboard;
    if (lastHome.current !== home || cameByBoat) {
      // By boat: step onto the pier. Otherwise (first load, "Go now", coming home): stand in the district.
      const at = cameByBoat ? dock.pierStart
        : base ? new THREE.Vector3(base.x, 0, base.z) : new THREE.Vector3(homeIsle.x, 0, homeIsle.z).add(dock.inward.clone().multiplyScalar(8));
      live.hero.x = at.x; live.hero.z = at.z; live.hero.tx = null; live.hero.tz = null; live.hero.aboard = false;
      live.boat.x = dock.berth.x; live.boat.z = dock.berth.z; live.boat.heading = dock.heading; live.boat.speed = 0; live.boat.wx = null; live.boat.wz = null;
    }
    live.hero.island = home;
    lastHome.current = home;
  }, [home, homeIsle, dock, base]);

  // Development builds only: tests read where the home pier is.
  useEffect(() => { if (process.env.NODE_ENV !== 'production' && dock) Object.assign((window as unknown as { __bbVoyage?: object }).__bbVoyage ?? {}, { dock }); }, [dock]);

  // Phase changes that move things around.
  useEffect(() => {
    if (!dock) return;
    if (phase === 'toDock') {
      // Follow the roads: join the route at its nearest point, then on to the end of the pier.
      const path = [...(route ?? []), { x: dock.pierStart.x, z: dock.pierStart.z }, { x: dock.pierEnd.x, z: dock.pierEnd.z }];
      let near = 0;
      path.forEach((p, i) => { if (Math.hypot(p.x - live.hero.x, p.z - live.hero.z) < Math.hypot(path[near].x - live.hero.x, path[near].z - live.hero.z)) near = i; });
      walkQueue.length = 0;
      walkQueue.push(...path.slice(near));
      const first = walkQueue.shift()!;
      live.hero.tx = first.x; live.hero.tz = first.z;
    }
    if (phase === 'sailing') { live.hero.aboard = true; window.dispatchEvent(new Event('bb-turn-stop')); }
    if (phase === 'idle' && live.hero.aboard) {
      // Turned back without landing: sail home instantly and step onto the pier.
      live.hero.aboard = false;
      live.hero.x = dock.pierStart.x; live.hero.z = dock.pierStart.z; live.hero.tx = null; live.hero.tz = null;
      live.boat.x = dock.berth.x; live.boat.z = dock.berth.z; live.boat.heading = dock.heading; live.boat.speed = 0; live.boat.wx = null; live.boat.wz = null;
    }
    if (phase !== 'toDock') walkQueue.length = 0;
  }, [phase, dock, route]);

  // "Auto-sail" from the HUD: set a course for an island's dock.
  useEffect(() => {
    const go = (e: Event) => {
      const isle = isles.find(i => i.id === (e as CustomEvent<string>).detail);
      if (!isle) return;
      const d = dockOf(isle);
      const p = d.berth.clone().add(d.inward.clone().multiplyScalar(6));
      live.boat.wx = p.x; live.boat.wz = p.z;
    };
    window.addEventListener('bb-autosail', go);
    return () => window.removeEventListener('bb-autosail', go);
  }, [isles]);

  if (!homeIsle || !dock) return null;
  return (
    <>
      <Ground isles={isles} homeIsle={homeIsle} dock={dock} />
      <Hero name={name} color={color} homeIsle={homeIsle} dock={dock} base={base} blocks={blocks} />
      <PlayerBoat painted={painted} isles={isles} solids={solids} home={home} onBoat={onBoat} dock={dock} />
      <Waypoint />
      <FollowCam />
      <Pirates painted={painted} solids={solids} />
    </>
  );
}

// ───────────── Tapping the world ─────────────

/** An invisible sheet over the whole sea: a tap (not a drag) walks the hero or steers the boat. */
function Ground({ homeIsle, dock }: { isles: Isle[]; homeIsle: Isle; dock: ReturnType<typeof dockOf> }) {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), []);
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return;
    const { x, z } = e.point;
    const phase = useVoyage.getState().phase;
    if (phase === 'sailing') { live.boat.wx = x; live.boat.wz = z; return; }
    if (phase !== 'idle' && phase !== 'toDock') return;
    walkQueue.length = 0;
    // Taps near the pier walk to the boat; taps elsewhere walk there, stopping at the beach.
    if (Math.hypot(x - dock.pierEnd.x, z - dock.pierEnd.z) < 6) { live.hero.tx = dock.pierEnd.x; live.hero.tz = dock.pierEnd.z; return; }
    const dx = x - homeIsle.x, dz = z - homeIsle.z, ang = Math.atan2(dz, dx);
    const max = shoreAt(homeIsle, ang) + 1.5, d = Math.min(Math.hypot(dx, dz), max);
    live.hero.tx = homeIsle.x + Math.cos(ang) * d; live.hero.tz = homeIsle.z + Math.sin(ang) * d;
  };
  return (
    <mesh material={mat} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} onClick={click}>
      <planeGeometry args={[MAP_BOUND * 2.4, MAP_BOUND * 2.4]} />
    </mesh>
  );
}

// ───────────── The hero ─────────────

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

function Hero({ name, color, homeIsle, dock, base, blocks = [] }: { name: string; color: string; homeIsle: Isle; dock: ReturnType<typeof dockOf>; base?: AdventureProps['base']; blocks?: AdventureProps['blocks'] }) {
  const root = useRef<THREE.Group>(null);
  const pose = useRef<Pose>({ speed: 0 });
  const rawWear = useProgress(s => s.wearing), owned = useProgress(s => s.shop);
  const wearing = useMemo(() => resolveWearing(rawWear, owned ?? []), [rawWear, owned]);
  const charItem = shopItem(wearing.character)!;
  const look: Look = charItem.look!;
  const shirtColor = look.shirt ?? color;
  const m = useMemo(() => ({
    shirt: mat(shirtColor, look.head === 'helmet' || look.boxHead ? { metalness: 0.55, roughness: 0.35 } : {}),
    skin: mat(look.skin, { roughness: look.big ? 1 : 0.8 }),
    pants: mat(look.pants, { roughness: 0.9 }),
    dark: mat('#2a1d14', { roughness: 0.9 }),
    head: mat(look.headColor ?? '#c0392b', look.head === 'crown' || look.head === 'tiara' ? { metalness: 0.7, roughness: 0.3 }
      : look.head === 'helmet' ? { metalness: 0.6, roughness: 0.3 } : look.head === 'bubble' ? { transparent: true, opacity: 0.35, roughness: 0.05 } : {}),
    cape: mat(look.cape ?? '#c0392b', { side: THREE.DoubleSide }),
    dress: mat(look.dress ?? '#7b2d8b'),
    tail: mat(look.tail ?? '#5a351c', { roughness: 1 }),
    beard: mat(look.beard ?? '#f4efe4', { roughness: 1 }),
    feather: mat(look.feather ?? '#d9452e'),
    bag: mat('#8a5a2c', { roughness: 0.9 }),
    steel: mat('#d5dde5', { metalness: 0.8, roughness: 0.25 }),
    wood: mat('#6b4a2b', { roughness: 0.9 }),
    orb: mat('#7ee0ff', { emissive: '#3fb6ff', emissiveIntensity: 0.6 }),
  }), [look, shirtColor]);
  const hatItem = shopItem(wearing.hat)!;
  const hat = useMemo(() => new THREE.MeshStandardMaterial({ color: hatItem.color, roughness: hatItem.id === 'hat-crown' ? 0.35 : 0.7, metalness: hatItem.id === 'hat-crown' ? 0.6 : 0 }), [hatItem]);
  // Start out facing the camera (it looks at the district from outside the island).
  const facing = useRef(base?.faceX !== undefined ? Math.atan2(base.faceX, base.faceZ ?? 1) : 0);
  // Left alone, the hero strolls around their district instead of standing still.
  const idle = useRef(3);

  // Is a spot walkable: dry land on the home island, or the pier boards.
  const onPier = (x: number, z: number) => {
    const a = dock.pierStart, b = dock.pierEnd, abx = b.x - a.x, abz = b.z - a.z;
    const t = THREE.MathUtils.clamp(((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz), 0, 1);
    return Math.hypot(x - (a.x + abx * t), z - (a.z + abz * t)) < 1.6;
  };
  // Houses and other solid things block free walking, but never the walk to the boat (that must always arrive).
  const clear = (x: number, z: number) => useVoyage.getState().phase !== 'idle' || blocks.every(b => Math.hypot(x - b.x, z - b.z) > b.r);
  const walkable = (x: number, z: number) => (shoreDist(homeIsle, x, z) < -2.2 && clear(x, z)) || onPier(x, z);

  // Walking with the keyboard: arrow keys or WASD, relative to where the camera looks.
  const keys = useRef(new Set<string>());
  const { controls } = useThree() as unknown as { controls: OrbitControlsImpl | null };
  useEffect(() => {
    const WALK_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
    const typing = (e: KeyboardEvent) => { const t = e.target as HTMLElement | null; return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
    const down = (e: KeyboardEvent) => {
      if (!WALK_KEYS.includes(e.code) || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (!keys.current.size) window.dispatchEvent(new Event('bb-turn-stop')); // stop any camera glide: we follow the hero now
      keys.current.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => { keys.current.delete(e.code); };
    const reset = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', reset);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', reset); };
  }, []);
  const fwd = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const g = root.current; if (!g) return;
    // True to life at every zoom: the name tag above the hero is what you spot from far away.
    const h = live.hero, t = clock.elapsedTime;
    let moving = false, speed = 0;
    // Standing height: on the ground, or stepping down onto the pier boards towards the water.
    const ground = (x: number, z: number) => onPier(x, z) ? THREE.MathUtils.lerp(0.17, -0.4, THREE.MathUtils.clamp((shoreDist(homeIsle, x, z) + 6) / 5, 0, 1)) : 0.17;
    camera.getWorldDirection(fwd);
    live.cam.bearing = Math.atan2(fwd.x, -fwd.z);
    const k = keys.current;
    const ix = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const iz = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    if (!h.aboard && (ix || iz) && useVoyage.getState().phase === 'idle') {
      camera.getWorldDirection(fwd).setY(0).normalize();
      const mx = fwd.x * iz - fwd.z * ix, mz = fwd.z * iz + fwd.x * ix, ml = Math.hypot(mx, mz) || 1;
      const v = WALK * (k.has('ShiftLeft') || k.has('ShiftRight') ? RUN : 1);
      const nx = h.x + (mx / ml) * v * dt, nz = h.z + (mz / ml) * v * dt;
      h.tx = null; h.tz = null;
      facing.current = Math.atan2(mx, mz);
      if (walkable(nx, nz)) {
        // The camera comes along, so the hero never walks off the screen.
        if (controls) { controls.target.x += nx - h.x; controls.target.z += nz - h.z; camera.position.x += nx - h.x; camera.position.z += nz - h.z; controls.update(); }
        h.x = nx; h.z = nz; moving = true; speed = v;
      }
      g.position.set(h.x, ground(h.x, h.z), h.z);
    } else if (h.aboard) {
      // Ride in the boat, standing at the stern.
      const back = dirOf(live.boat.heading).multiplyScalar(-1.3);
      g.position.set(live.boat.x + back.x, -0.04 + Math.sin(t * 1.4) * 0.12, live.boat.z + back.z);
      facing.current = Math.PI / 2 + live.boat.heading;
    } else if (h.tx !== null && h.tz !== null) {
      const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz);
      // Arrived: stop, and turn back towards the camera so we see the hero's face.
      if (d < 0.25 && walkQueue.length) { const n = walkQueue.shift()!; h.tx = n.x; h.tz = n.z; }
      else if (d < 0.25) { h.tx = null; h.tz = null; if (base?.faceX !== undefined && !useVoyage.getState().phase.startsWith('to')) facing.current = Math.atan2(base.faceX, base.faceZ ?? 1); }
      else {
        // Heading for the boat the hero runs (the island is big), and nothing may stop them on the way.
        const toBoat = useVoyage.getState().phase === 'toDock';
        // Off to the boat (or somewhere far): run.
        const v = WALK * (toBoat || d > 25 || walkQueue.length ? RUN * 1.35 : 1);
        const step = Math.min(d, v * dt), nx = h.x + (dx / d) * step, nz = h.z + (dz / d) * step;
        if (toBoat || walkable(nx, nz) || !walkable(h.x, h.z)) { h.x = nx; h.z = nz; moving = true; speed = v; facing.current = Math.atan2(dx, dz); }
        else { h.tx = null; h.tz = null; }
      }
      g.position.set(h.x, ground(h.x, h.z), h.z);
      // Reached the boat while a voyage is waiting: time for the unlock question.
      if (useVoyage.getState().phase === 'toDock' && Math.hypot(h.x - dock.pierEnd.x, h.z - dock.pierEnd.z) < 2.2) useVoyage.getState().reachDock();
    } else {
      g.position.set(h.x, ground(h.x, h.z), h.z);
      if (useVoyage.getState().phase === 'toDock' && Math.hypot(h.x - dock.pierEnd.x, h.z - dock.pierEnd.z) < 2.2) useVoyage.getState().reachDock();
      // Stroll: every few seconds, wander to a nearby spot around home (only when nothing else is going on).
      idle.current -= dt;
      if (idle.current <= 0 && useVoyage.getState().phase === 'idle') {
        idle.current = 4 + Math.random() * 5;
        const cx = base?.x ?? h.x, cz = base?.z ?? h.z;
        const a = Math.random() * Math.PI * 2, r = 0.4 + Math.random() * 1.2; // stay near home so they stay on screen
        const wx = cx + Math.cos(a) * r, wz = cz + Math.sin(a) * r;
        if (walkable(wx, wz)) { h.tx = wx; h.tz = wz; }
      }
    }
    if (moving) idle.current = Math.max(idle.current, 3);
    // Turn smoothly, swing arms and legs while walking, bob a little when standing.
    g.rotation.y += wrap(facing.current - g.rotation.y) * Math.min(1, dt * 10);
    pose.current.speed = moving ? speed : 0;
  });

  return (
    <group ref={root} rotation-y={facing.current}>
      <Person look={look} shirt={shirtColor} pose={pose}
        headwear={<>
          {look.boxHead && <>
            <mesh material={m.skin} castShadow position={[0, 1.72, 0]}><boxGeometry args={[0.52, 0.46, 0.48]} /></mesh>
            {[-0.1, 0.1].map(x => <mesh key={x} material={m.orb} position={[x, 1.76, 0.25]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
          </>}
          {look.head === 'hood' && <mesh material={m.head} position={[0, 1.74, -0.03]}><sphereGeometry args={[0.36, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>}
          {look.beard && <mesh material={m.beard} castShadow position={[0, 1.52, 0.16]} scale={[0.9, 1.15, 0.7]}><sphereGeometry args={[0.2, 14, 12]} /></mesh>}
          {look.head && <Headwear look={look} m={m} />}
          {!hasOwnHead(charItem.id) && <HatModel id={hatItem.id} mat={hat} />}
        </>}
        back={<>
          {charItem.id === 'char-explorer' && <group position={[0, 0.27, -0.16]}>
            <mesh material={m.bag} castShadow><boxGeometry args={[0.3, 0.36, 0.13]} /></mesh>
            <mesh material={m.bag} position={[0, 0.12, 0.02]} rotation-x={0.25}><boxGeometry args={[0.31, 0.14, 0.12]} /></mesh>
            {[-0.09, 0.09].map(x => <mesh key={x} material={m.dark} position={[x, 0.05, 0.2]}><boxGeometry args={[0.035, 0.42, 0.012]} /></mesh>)}
          </group>}
          {look.prop === 'sword' && <group position={[0.06, 0.18, -0.14]} rotation-z={0.55} scale={0.62}>
            <mesh material={m.steel} castShadow><boxGeometry args={[0.07, 0.9, 0.02]} /></mesh>
            <mesh material={m.dark} position={[0, -0.5, 0]}><boxGeometry args={[0.26, 0.05, 0.06]} /></mesh>
            <mesh material={m.wood} position={[0, -0.62, 0]}><cylinderGeometry args={[0.03, 0.03, 0.2, 6]} /></mesh>
          </group>}
        </>}
        hand={look.prop === 'staff' && <group position={[0, 0.2, 0.02]}>
          <mesh material={m.wood} castShadow><cylinderGeometry args={[0.018, 0.022, 1.55, 8]} /></mesh>
          <mesh material={m.orb} position={[0, 0.82, 0]}><sphereGeometry args={[0.06, 14, 12]} /></mesh>
        </group>} />
      {wearing.pet !== 'pet-none' && <group position={[0.2, 1.5, -0.02]} scale={0.55}><group position={[-0.36, -1.42, 0]}><Pet color={shopItem(wearing.pet)!.color} /></group></group>}
      <Label position={[0, look.head === 'wizard' || hatItem.id === 'hat-wizard' ? 2.35 : 2.15, 0]} zMax={35}>
        <span className="font-game outlined whitespace-nowrap rounded-lg border-2 border-[#140b05] px-2 py-0.5 text-xs text-[#fffdf6] shadow-[2px_3px_0_rgba(0,0,0,0.45)]"
          style={{ background: color }}>{name}</span>
      </Label>
    </group>
  );
}

/** Headwear that comes with a character (crown, horns, helmet...). */
function Headwear({ look, m }: { look: Look; m: Record<string, THREE.Material> }) {
  const h = m.head;
  switch (look.head) {
    case 'crown':
      return <>
        <mesh material={h} castShadow position={[0, 2.03, 0]}><cylinderGeometry args={[0.27, 0.25, 0.16, 16, 1, true]} /></mesh>
        {[0, 1, 2, 3, 4].map(i => { const a = (i / 5) * Math.PI * 2; return <mesh key={i} material={h} castShadow position={[Math.sin(a) * 0.24, 2.16, Math.cos(a) * 0.24]}><coneGeometry args={[0.055, 0.15, 6]} /></mesh>; })}
      </>;
    case 'tiara':
      return <>
        <mesh material={h} position={[0, 1.98, 0.05]} rotation-x={-0.35}><torusGeometry args={[0.24, 0.025, 6, 20, Math.PI]} /></mesh>
        <mesh material={h} position={[0, 2.1, 0.16]}><coneGeometry args={[0.05, 0.14, 6]} /></mesh>
      </>;
    case 'horns':
      return <>
        <mesh material={h} castShadow position={[-0.24, 2.02, 0]} rotation-z={0.6}><coneGeometry args={[0.07, 0.36, 8]} /></mesh>
        <mesh material={h} castShadow position={[0.24, 2.02, 0]} rotation-z={-0.6}><coneGeometry args={[0.07, 0.36, 8]} /></mesh>
      </>;
    case 'helmet':
      return <>
        <mesh material={h} castShadow position={[0, 1.76, 0]}><sphereGeometry args={[0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /></mesh>
        <mesh material={h} position={[0, 1.74, 0.29]}><boxGeometry args={[0.36, 0.05, 0.05]} /></mesh>
        <mesh material={m.feather} castShadow position={[0, 2.12, -0.08]} rotation-x={-0.5}><capsuleGeometry args={[0.05, 0.3, 4, 6]} /></mesh>
      </>;
    case 'tricorn':
      return <>
        <mesh material={h} castShadow position={[0, 1.97, 0]} rotation-y={Math.PI / 6}><cylinderGeometry args={[0.55, 0.55, 0.1, 3]} /></mesh>
        <mesh material={h} castShadow position={[0, 2.06, 0]} scale={[1, 0.75, 1]}><sphereGeometry args={[0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh material={m.feather} castShadow position={[0.2, 2.2, -0.1]} rotation={[-0.4, 0, -0.7]}><capsuleGeometry args={[0.05, 0.36, 4, 6]} /></mesh>
      </>;
    case 'wizard':
      return <>
        <mesh material={h} castShadow position={[0, 1.95, 0]}><cylinderGeometry args={[0.52, 0.52, 0.04, 20]} /></mesh>
        <mesh material={h} castShadow position={[0, 2.38, -0.04]} rotation-x={-0.12}><coneGeometry args={[0.29, 0.85, 16]} /></mesh>
        <mesh position={[0.12, 2.25, 0.2]}><octahedronGeometry args={[0.06]} /><meshBasicMaterial color="#ffe27a" /></mesh>
      </>;
    case 'antenna':
      return <>
        <mesh material={m.dark} position={[0, 2.08, 0]}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /></mesh>
        <mesh material={h} position={[0, 2.25, 0]}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
      </>;
    case 'bubble':
      return <mesh material={h} position={[0, 1.74, 0]}><sphereGeometry args={[0.42, 22, 16]} /></mesh>;
    case 'dragon':
      return <>
        <mesh material={h} castShadow position={[0, 1.8, -0.02]}><sphereGeometry args={[0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} /></mesh>
        <mesh material={m.beard} castShadow position={[-0.2, 2.08, -0.05]} rotation={[-0.5, 0, 0.5]}><coneGeometry args={[0.06, 0.3, 6]} /></mesh>
        <mesh material={m.beard} castShadow position={[0.2, 2.08, -0.05]} rotation={[-0.5, 0, -0.5]}><coneGeometry args={[0.06, 0.3, 6]} /></mesh>
      </>;
    default: return null;
  }
}

/** The hat the player picked at the trading post. */
function HatModel({ id, mat }: { id: string; mat: THREE.Material }) {
  switch (id) {
    case 'hat-straw':
      return <>
        <mesh material={mat} castShadow position={[0, 1.95, 0]}><cylinderGeometry args={[0.68, 0.7, 0.04, 22]} /></mesh>
        <mesh material={mat} castShadow position={[0, 2.05, 0]}><cylinderGeometry args={[0.26, 0.3, 0.2, 16]} /></mesh>
        <mesh position={[0, 1.99, 0]}><cylinderGeometry args={[0.305, 0.305, 0.07, 16]} /><meshStandardMaterial color="#b0442c" /></mesh>
      </>;
    case 'hat-cap':
      return <>
        <mesh material={mat} castShadow position={[0, 1.9, 0]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.32, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh material={mat} castShadow position={[0, 1.91, -0.36]}><boxGeometry args={[0.36, 0.03, 0.26]} /></mesh>
      </>;
    case 'hat-pirate':
      return <>
        <mesh material={mat} castShadow position={[0, 1.96, 0]} rotation-y={Math.PI / 6}><cylinderGeometry args={[0.6, 0.6, 0.12, 3]} /></mesh>
        <mesh material={mat} castShadow position={[0, 2.06, 0]} scale={[1, 0.75, 1]}><sphereGeometry args={[0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 2.04, 0.3]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#f4efe4" /></mesh>
      </>;
    case 'hat-wizard':
      return <>
        <mesh material={mat} castShadow position={[0, 1.95, 0]}><cylinderGeometry args={[0.55, 0.55, 0.04, 20]} /></mesh>
        <mesh material={mat} castShadow position={[0, 2.38, -0.04]} rotation-x={-0.12}><coneGeometry args={[0.3, 0.85, 16]} /></mesh>
        <mesh position={[0.12, 2.25, 0.2]}><octahedronGeometry args={[0.06]} /><meshBasicMaterial color="#ffe27a" /></mesh>
      </>;
    case 'hat-crown':
      return <>
        <mesh material={mat} castShadow position={[0, 2.02, 0]}><cylinderGeometry args={[0.3, 0.28, 0.18, 16, 1, true]} /></mesh>
        {[0, 1, 2, 3, 4].map(i => {
          const a = (i / 5) * Math.PI * 2;
          return <mesh key={i} material={mat} castShadow position={[Math.sin(a) * 0.27, 2.17, Math.cos(a) * 0.27]}><coneGeometry args={[0.06, 0.16, 6]} /></mesh>;
        })}
        <mesh position={[0, 2.02, 0.29]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color="#d9452e" /></mesh>
      </>;
    default: // the explorer hat
      return <>
        <mesh material={mat} castShadow position={[0, 1.95, 0]}><cylinderGeometry args={[0.5, 0.5, 0.05, 20]} /></mesh>
        <mesh material={mat} castShadow position={[0, 2.08, 0]}><cylinderGeometry args={[0.22, 0.27, 0.26, 16]} /></mesh>
      </>;
  }
}

/** A little bird that rides on the hero's shoulder and bobs its head. */
function Pet({ color }: { color: string }) {
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (head.current) head.current.rotation.y = Math.sin(clock.elapsedTime * 1.7) * 0.6; });
  return (
    <group position={[0.36, 1.42, 0]}>
      <mesh castShadow scale={[0.8, 1, 0.8]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
      <mesh castShadow position={[0, -0.05, -0.15]} rotation-x={0.6}><boxGeometry args={[0.08, 0.04, 0.22]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
      <group ref={head} position={[0, 0.15, 0.02]}>
        <mesh castShadow><sphereGeometry args={[0.09, 12, 10]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
        <mesh position={[0, -0.01, 0.1]} rotation-x={Math.PI / 2}><coneGeometry args={[0.035, 0.08, 8]} /><meshStandardMaterial color="#f2b33a" /></mesh>
        <mesh position={[-0.045, 0.025, 0.07]}><sphereGeometry args={[0.018, 6, 6]} /><meshBasicMaterial color="#140b05" /></mesh>
        <mesh position={[0.045, 0.025, 0.07]}><sphereGeometry args={[0.018, 6, 6]} /><meshBasicMaterial color="#140b05" /></mesh>
      </group>
    </group>
  );
}

// ───────────── The player's boat ─────────────

function PlayerBoat({ painted, isles, solids, home, onBoat, dock }: {
  painted: THREE.Material; isles: Isle[]; solids: Isle[]; home: string; onBoat: () => void; dock: ReturnType<typeof dockOf>;
}) {
  const ref = useRef<THREE.Group>(null);
  const sail = useProgress(s => shopItem(resolveWearing(s.wearing, s.shop ?? []).sail)!.color);
  const geo = useMemo(() => boat(sail), [sail]);
  const ignore = useRef<Set<string>>(new Set());
  // Every island's pier is solid: the boat bumps into it instead of sailing through the planks.
  const piers = useMemo(() => isles.map(dockOf), [isles]);
  // The "Your boat" sign steps aside once the hero is on the pier, so it never covers their name.
  const [heroNear, setHeroNear] = useState(false);
  const nearRef = useRef(false);
  const phaseRef = useRef(useVoyage.getState().phase);
  useEffect(() => useVoyage.subscribe(s => {
    // Leaving an island (or choosing to keep sailing past one): don't offer it again until we are clear of it.
    if (s.phase === 'sailing' && phaseRef.current === 'unlock') ignore.current = new Set([home]);
    if (s.phase === 'sailing' && phaseRef.current === 'landing' && s.landingAt) ignore.current.add(s.landingAt);
    phaseRef.current = s.phase;
  }), [home]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const g = ref.current; if (!g) return;
    const b = live.boat, t = clock.elapsedTime, phase = useVoyage.getState().phase;
    const near = Math.hypot(live.hero.x - dock.pierEnd.x, live.hero.z - dock.pierEnd.z) < 9;
    if (near !== nearRef.current) { nearRef.current = near; setHeroNear(near); }
    if (phase === 'sailing') {
      let target = 0;
      if (input.turn || input.thrust) {
        b.wx = null; b.wz = null;
        b.heading = wrap(b.heading - input.turn * 1.9 * dt);
        target = input.thrust * SAIL;
      } else if (b.wx !== null && b.wz !== null) {
        const dx = b.wx - b.x, dz = b.wz - b.z, d = Math.hypot(dx, dz);
        if (d < 3) { b.wx = null; b.wz = null; }
        else {
          const diff = wrap(headingTo(dx, dz) - b.heading);
          b.heading = wrap(b.heading + THREE.MathUtils.clamp(diff, -2.3 * dt, 2.3 * dt));
          target = SAIL * THREE.MathUtils.clamp(d / 18, 0.25, 1) * THREE.MathUtils.clamp(Math.cos(diff), 0.3, 1);
        }
      }
      b.speed += (target - b.speed) * Math.min(1, dt * 1.6);
      const dir = dirOf(b.heading);
      b.x += dir.x * b.speed * dt; b.z += dir.z * b.speed * dt;
      // Bump off beaches and rocks instead of sailing through them. Both the middle of the boat
      // and its bow must stay in the water, so the front never pokes up onto the sand.
      for (const isle of solids) {
        for (const reach of [0, 1.6]) {
          const px = b.x + dir.x * reach, pz = b.z + dir.z * reach;
          const sd = shoreDist(isle, px, pz) - (reach ? 0.6 : 1.4);
          if (sd < 0) {
            const dx = px - isle.x, dz = pz - isle.z, d = Math.hypot(dx, dz) || 1;
            b.x -= (dx / d) * sd; b.z -= (dz / d) * sd; b.speed *= 0.6;
          }
        }
      }
      // The piers: keep the boat (middle and bow) a hull's width away from the planks.
      for (const p of piers) {
        const ax = p.pierStart.x, az = p.pierStart.z, bx = p.pierEnd.x + p.inward.x * 0.6, bz = p.pierEnd.z + p.inward.z * 0.6;
        const abx = bx - ax, abz = bz - az, len2 = abx * abx + abz * abz;
        for (const reach of [0, 1.6]) {
          const px = b.x + dir.x * reach, pz = b.z + dir.z * reach;
          const t = THREE.MathUtils.clamp(((px - ax) * abx + (pz - az) * abz) / len2, 0, 1);
          const cx = ax + abx * t, cz = az + abz * t, dx = px - cx, dz = pz - cz, d = Math.hypot(dx, dz) || 0.001;
          const min = reach ? 1.2 : 1.9;
          if (d < min) { b.x += (dx / d) * (min - d); b.z += (dz / d) * (min - d); b.speed *= 0.5; }
        }
      }
      // Bump into other boats: both bounce, ours glances off at an angle, theirs turns around.
      for (const other of Object.values(traffic)) {
        const dx = b.x - other.x, dz = b.z - other.z, d = Math.hypot(dx, dz) || 0.001, min = other.r + 1.9;
        if (d >= min) continue;
        const nx = dx / d, nz = dz / d;
        b.x += nx * (min - d); b.z += nz * (min - d);
        const fx = Math.cos(b.heading), fz = -Math.sin(b.heading), along = fx * nx + fz * nz;
        if (along < 0) { // heading into it: reflect our course off the other boat
          const rx = fx - 2 * along * nx, rz = fz - 2 * along * nz;
          b.heading = headingTo(rx, rz);
          b.wx = null; b.wz = null;
        }
        b.speed *= 0.45;
        other.bumped = true;
      }
      const r = Math.hypot(b.x, b.z);
      if (r > MAP_BOUND) { b.x *= MAP_BOUND / r; b.z *= MAP_BOUND / r; b.speed *= 0.5; }
      // Close to a language island's shore: offer to land.
      for (const isle of isles) {
        const sd = shoreDist(isle, b.x, b.z);
        if (ignore.current.has(isle.id)) { if (sd > 26) ignore.current.delete(isle.id); continue; }
        if (sd < 7) { b.speed = 0; b.wx = null; b.wz = null; useVoyage.getState().offerLanding(isle.id); break; }
      }
    } else if (phase !== 'caught' && phase !== 'landing') {
      // Moored: rest at the berth.
      b.x += (dock.berth.x - b.x) * Math.min(1, dt * 3); b.z += (dock.berth.z - b.z) * Math.min(1, dt * 3);
      b.heading += wrap(dock.heading - b.heading) * Math.min(1, dt * 3);
      b.speed = 0;
    } else b.speed *= 0.9;
    g.position.set(b.x, -1.05 + Math.sin(t * 1.4) * 0.12, b.z);
    g.rotation.set(Math.sin(t * 1.1) * 0.05, b.heading, Math.sin(t * 0.9) * 0.06 - b.speed * 0.004);
  });

  const phase = useVoyage(s => s.phase);
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (phase === 'idle') onBoat();
    else if (phase === 'toDock') { walkQueue.length = 0; live.hero.tx = dock.pierEnd.x; live.hero.tz = dock.pierEnd.z; }
  };
  return (
    <group ref={ref} onClick={click}
      onPointerOver={() => { if (phase === 'idle' || phase === 'toDock') document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}>
      <mesh geometry={geo} material={painted} scale={2.2} castShadow />
      {/* A wake while moving */}
      {phase === 'toDock' && !heroNear && (
        <Label position={[0, 5.4, 0]} zMax={36}>
          <span className="ribbon sway whitespace-nowrap text-sm">Your boat</span>
        </Label>
      )}
    </group>
  );
}

/** A ring on the water where the boat is heading. */
function Waypoint() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current; if (!m) return;
    const b = live.boat, on = useVoyage.getState().phase === 'sailing' && b.wx !== null && b.wz !== null;
    m.visible = on;
    if (on) { m.position.set(b.wx!, -0.7, b.wz!); const s = 1 + Math.sin(clock.elapsedTime * 4) * 0.12; m.scale.set(s, s, s); }
  });
  return <mesh ref={ref} rotation-x={-Math.PI / 2} visible={false}><ringGeometry args={[1.6, 2.3, 32]} /><meshBasicMaterial color="#fff3dc" transparent opacity={0.85} depthWrite={false} /></mesh>;
}

/** While at sea the camera travels with the boat (you can still turn and zoom around it). */
function FollowCam() {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: OrbitControlsImpl | null };
  const last = useRef<{ x: number; z: number } | null>(null);
  useFrame(() => {
    const phase = useVoyage.getState().phase;
    const atSea = phase === 'sailing' || phase === 'caught' || phase === 'landing';
    if (!atSea || !controls) { last.current = null; return; }
    const b = live.boat;
    if (!last.current) {
      // First frame at sea: centre on the boat.
      last.current = { x: controls.target.x, z: controls.target.z };
    }
    const tx = controls.target.x + (b.x - controls.target.x) * 0.08, tz = controls.target.z + (b.z - controls.target.z) * 0.08;
    const dx = tx - controls.target.x, dz = tz - controls.target.z;
    controls.target.x += dx; controls.target.z += dz; camera.position.x += dx; camera.position.z += dz;
    controls.update();
  });
  return null;
}

// ───────────── Pirates ─────────────

interface Ship { x: number; z: number; heading: number; mode: 'anchor' | 'hunt' | 'chase' | 'flee' | 'home'; timer: number; tx: number; tz: number; cool: number; home: { x: number; z: number } }

function Pirates({ painted, solids }: { painted: THREE.Material; solids: Isle[] }) {
  const geo = useMemo(() => boat('#26221f'), []);
  const rock = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5b5650', roughness: 1, flatShading: true }), []);
  const sandMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cdb48a', roughness: 1 }), []);
  const flagMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d1a18', side: THREE.DoubleSide }), []);
  const ships = useRef<Ship[]>(COVES.map((c, i) => {
    const out = new THREE.Vector3(c.x, 0, c.z).normalize();
    const hx = c.x + out.x * 30, hz = c.z + out.z * 30;
    return { x: hx, z: hz, heading: i, mode: 'anchor', timer: 1 + i * 1.5, tx: hx, tz: hz, cool: 0, home: { x: hx, z: hz } };
  }));
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const t = clock.elapsedTime, phase = useVoyage.getState().phase, b = live.boat;
    // The pirate hunter: pirates who spot this hero turn tail and run.
    const st = useProgress.getState();
    const hunter = st.wearing?.character === 'char-hunter' && (st.shop ?? []).includes('char-hunter');
    let anyChase = false;
    ships.current.forEach((s, i) => {
      s.cool = Math.max(0, s.cool - dt);
      const toBoat = Math.hypot(b.x - s.x, b.z - s.z);
      if (hunter && phase === 'sailing' && toBoat < SPOT && s.mode !== 'flee') s.mode = 'flee';
      if (!hunter && phase === 'sailing' && s.cool === 0 && s.mode !== 'chase' && s.mode !== 'flee' && toBoat < SPOT) s.mode = 'chase';
      if (s.mode === 'chase' && (hunter || phase !== 'sailing' || toBoat > LOSE)) { s.mode = 'home'; s.cool = 6; }
      if (s.mode === 'flee' && (phase !== 'sailing' || toBoat > LOSE)) { s.mode = 'home'; s.cool = 6; }
      let speed = PIRATE_PATROL;
      if (s.mode === 'anchor') {
        speed = 0; s.timer -= dt;
        if (s.timer <= 0) {
          // Off hunting: a trip somewhere within reach of the cove.
          const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 150;
          s.tx = s.home.x + Math.cos(a) * d; s.tz = s.home.z + Math.sin(a) * d;
          const r = Math.hypot(s.tx, s.tz); if (r > MAP_BOUND - 5) { s.tx *= (MAP_BOUND - 5) / r; s.tz *= (MAP_BOUND - 5) / r; }
          s.mode = 'hunt';
        }
      } else if (s.mode === 'chase') {
        anyChase = true; speed = PIRATE_CHASE; s.tx = b.x; s.tz = b.z;
        if (toBoat < CATCH) { useVoyage.getState().caught(COVES[i]?.name); s.mode = 'home'; s.cool = 25; }
      } else if (s.mode === 'flee') {
        // Straight away from the hero, as fast as the sails allow.
        speed = PIRATE_CHASE * 1.05;
        const ax = s.x - b.x, az = s.z - b.z, ad = Math.hypot(ax, az) || 1;
        s.tx = s.x + (ax / ad) * 80; s.tz = s.z + (az / ad) * 80;
        const r = Math.hypot(s.tx, s.tz); if (r > MAP_BOUND - 5) { s.tx *= (MAP_BOUND - 5) / r; s.tz *= (MAP_BOUND - 5) / r; }
      } else if (s.mode === 'home') { s.tx = s.home.x; s.tz = s.home.z; }
      const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz);
      if (speed > 0 && d > 2) {
        const diff = wrap(headingTo(dx, dz) - s.heading);
        s.heading = wrap(s.heading + THREE.MathUtils.clamp(diff, -1.8 * dt, 1.8 * dt));
        const dir = dirOf(s.heading);
        s.x += dir.x * speed * dt; s.z += dir.z * speed * dt;
        for (const isle of solids) {
          const sd = shoreDist(isle, s.x, s.z) - 1.5;
          if (sd < 0) { const ox = s.x - isle.x, oz = s.z - isle.z, od = Math.hypot(ox, oz) || 1; s.x -= (ox / od) * sd; s.z -= (oz / od) * sd; }
        }
      } else if (s.mode === 'hunt') { s.mode = 'home'; }
      else if (s.mode === 'home' && d <= 2) { s.mode = 'anchor'; s.timer = 3 + Math.random() * 5; } // a short rest, then out again
      const key = `pirate${i}`;
      if (traffic[key]?.bumped && s.mode !== 'chase') { s.heading = wrap(s.heading + Math.PI); s.mode = 'home'; }
      traffic[key] = { x: s.x, z: s.z, r: SHIP, bumped: false };
      const g = refs.current[i];
      if (g) {
        g.position.set(s.x, -1.6 + Math.sin(t * 1.2 + i) * 0.2, s.z);
        g.rotation.set(Math.sin(t + i) * 0.05, s.heading, Math.sin(t * 0.8 + i) * 0.07);
      }
    });
    useVoyage.getState().setChased(anyChase);
  });

  return (
    <>
      {COVES.map((c, i) => (
        <group key={c.id}>
          {/* The hideout: a sandy reef, jagged rocks, a shack and the black flag */}
          <mesh material={sandMat} position={[c.x, -0.7, c.z]} receiveShadow><cylinderGeometry args={[c.r + 0.5, c.r + 3, 1.4, 20]} /></mesh>
          {/* Jagged rocks: a ring of crags with a tall one at the back, sized to the island */}
          {Array.from({ length: 12 }, (_, k) => {
            const a = k * 0.53 + i, d = c.r * (0.3 + (k % 4) * 0.16), s = (1.8 + (k % 3) * 1.1) * (c.r / 22) * (k === 0 ? 1.9 : 1);
            return <mesh key={k} geometry={rock} material={rockMat} castShadow position={[c.x + Math.cos(a) * d, s * 0.45, c.z + Math.sin(a) * d]} scale={[s, s * 1.35, s]} rotation={[k, k * 2, 0]} />;
          })}
          {/* The pirates' shack and their jolly roger */}
          <mesh position={[c.x - 3, 1.6, c.z + 4]} castShadow><boxGeometry args={[5, 3.2, 4]} /><meshStandardMaterial color="#5a3a22" roughness={1} /></mesh>
          <mesh position={[c.x - 3, 3.9, c.z + 4]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.9, 1.8, 4]} /><meshStandardMaterial color="#2e231c" roughness={1} /></mesh>
          <mesh position={[c.x + 2, 7, c.z - 2]} castShadow><cylinderGeometry args={[0.18, 0.22, 14, 6]} /><meshStandardMaterial color="#4a3020" /></mesh>
          <mesh material={flagMat} position={[c.x + 4.1, 12.6, c.z - 2]}><planeGeometry args={[4.2, 2.7]} /></mesh>
          <mesh position={[c.x + 4.1, 12.6, c.z - 1.96]}><circleGeometry args={[0.7, 16]} /><meshBasicMaterial color="#f4efe4" /></mesh>
          <Label position={[c.x, 17, c.z]} zMax={30}>
            <span className="font-game flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#140b05] bg-[#2a201a] px-2.5 py-1 text-sm text-[#f4efe4] shadow-[3px_4px_0_rgba(0,0,0,0.5)]">
              <Skull size={18} />{c.name}
            </span>
          </Label>
        </group>
      ))}
      {ships.current.map((_, i) => (
        <group key={i} ref={el => { refs.current[i] = el; }}>
          <group scale={SHIP}>
            <mesh geometry={geo} material={painted} castShadow />
            {/* The black flag with its white skull, at the masthead */}
            <mesh position={[0.25, 2.62, 0]}><boxGeometry args={[0.5, 0.32, 0.02]} /><meshStandardMaterial color="#1d1a18" /></mesh>
            <mesh position={[0.25, 2.62, 0.012]}><circleGeometry args={[0.08, 10]} /><meshBasicMaterial color="#f4efe4" /></mesh>
            <mesh position={[0.25, 2.62, -0.012]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.08, 10]} /><meshBasicMaterial color="#f4efe4" /></mesh>
          </group>
        </group>
      ))}
    </>
  );
}
