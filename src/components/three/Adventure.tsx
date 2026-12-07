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
import { chaseSpeed, hitChance, reloadTime, turfOf, WAR_HP, WAR_MAX, WAR_RANGE } from '@/game/pirateWar';
import { input, live, traffic, useVoyage, wars, type War } from '@/game/voyage';
import Cannons, { type Guns } from './Cannons';
import { palmTree, pirateBody, pirateCamp, pirateLeg, pirateShip, PIRATE_SHIP, PLAYER_SHIP, playerShip } from './kit';
import { Label } from './Label';
import Person, { type Pose } from './Person';
import { BEACH, COVES, dockOf, HUB_ISLE, type Isle, MAP_BOUND, SEA_BOUND, shoreAt, shoreDist } from './world';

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
const LOSE = 230;      // and give up beyond this one
const CHASE_MAX = 45;  // or after this many seconds
const CATCH = 15;      // centre to centre: the galleon has come alongside
const SHIP_R = 9;      // the galleon's bumping radius
const SEA = -1.1;      // the waterline
/** Points along the player's ship (stern, middle, bow) that must stay in the water, and how much room each needs. */
const HULL = [{ at: -4.6, room: 1.3 }, { at: 0, room: 2.1 }, { at: 5.2, room: 0.9 }];

/** How firmly the boarding pirates have hold of the hero (0 = free, 1 = seized by both arms). */
const grip = { held: 0 };

/** Which way a heading points. Pass a vector to fill (the per-frame loops do, so they allocate nothing). */
const dirOf = (h: number, out = new THREE.Vector3()) => out.set(Math.cos(h), 0, -Math.sin(h));
/** Scratch vectors for the per-frame loops below. */
const D1 = new THREE.Vector3(), D2 = new THREE.Vector3();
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
    if (phase === 'sailing') {
      // A course beyond the edge of the sea is set to the edge in that direction.
      const r = Math.hypot(x, z), k = r > SEA_BOUND - 6 ? (SEA_BOUND - 6) / r : 1;
      live.boat.wx = x * k; live.boat.wz = z * k; return;
    }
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
      <planeGeometry args={[SEA_BOUND * 2.4, SEA_BOUND * 2.4]} />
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
      // Ride in the ship, at the wheel on the quarterdeck.
      const back = dirOf(live.boat.heading, D1).multiplyScalar(PLAYER_SHIP.wheel - 0.7);
      g.position.set(live.boat.x + back.x, SEA + PLAYER_SHIP.aftDeck + 0.06 + Math.sin(t * 1.4) * 0.12, live.boat.z + back.z);
      facing.current = Math.PI / 2 + live.boat.heading;
      // Seized by the pirates: wriggle and kick to get free.
      if (grip.held > 0.5) {
        const side = dirOf(live.boat.heading + Math.PI / 2, D2), w = Math.sin(t * 15) * 0.07 * grip.held;
        g.position.x += side.x * w; g.position.z += side.z * w; g.position.y += Math.abs(Math.sin(t * 9)) * 0.08 * grip.held;
        facing.current += Math.sin(t * 7) * 0.35 * grip.held;
        moving = true; speed = 2.2 * grip.held;
      }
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
    g.rotation.z = h.aboard && grip.held > 0.5 ? Math.sin(t * 15) * 0.1 * grip.held : 0;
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

// ───────────── The player's ship ─────────────

/** How well the rudder bites: barely at a standstill, fully once the ship is moving. */
const steerage = (speed: number) => 0.3 + 0.7 * THREE.MathUtils.clamp(speed / (SAIL * 0.45), 0, 1);

/**
 * Floats a ship on the swell: bobbing, rolling and pitching, heeling over into a turn and
 * dipping its bow as it gathers speed. The same pose is used to place people on its deck.
 */
function shipPose(o: THREE.Object3D, x: number, z: number, heading: number, t: number, seed: number, speed: number, turn: number, big = 1) {
  o.rotation.order = 'YXZ';
  o.position.set(x, SEA + Math.sin(t * 1.4 / big + seed) * 0.12 * big, z);
  o.rotation.set(Math.sin(t * 1.1 / big + seed) * 0.045 / big + THREE.MathUtils.clamp(turn * speed * 0.004, -0.14, 0.14), heading, Math.sin(t * 0.9 / big + seed) * 0.035 / big - speed * 0.0012);
}

function PlayerBoat({ painted, isles, solids, home, onBoat, dock }: {
  painted: THREE.Material; isles: Isle[]; solids: Isle[]; home: string; onBoat: () => void; dock: ReturnType<typeof dockOf>;
}) {
  const ref = useRef<THREE.Group>(null);
  const sail = useProgress(s => shopItem(resolveWearing(s.wearing, s.shop ?? []).sail)!.color);
  const geo = useMemo(() => playerShip(sail).body, [sail]);
  const turnRate = useRef(0);
  const ignore = useRef<Set<string>>(new Set());
  // Every island's pier is solid: the boat bumps into it instead of sailing through the planks.
  const piers = useMemo(() => isles.map(dockOf), [isles]);
  // The "Your ship" sign steps aside once the hero is on the pier, so it never covers their name.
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
        // A real sailing ship steers with its rudder: it turns well under way, only slowly when nearly stopped (never backwards).
        const rate = 1.5 * steerage(b.speed) * input.turn;
        b.heading = wrap(b.heading - rate * dt); turnRate.current = rate;
        target = input.thrust * SAIL;
      } else if (b.wx !== null && b.wz !== null) {
        const dx = b.wx - b.x, dz = b.wz - b.z, d = Math.hypot(dx, dz);
        if (d < 3) { b.wx = null; b.wz = null; }
        else {
          const diff = wrap(headingTo(dx, dz) - b.heading);
          const max = 1.8 * steerage(Math.max(b.speed, SAIL * 0.25)) * dt, step = THREE.MathUtils.clamp(diff, -max, max);
          b.heading = wrap(b.heading + step); turnRate.current = -step / Math.max(dt, 1e-4);
          target = SAIL * THREE.MathUtils.clamp(d / 18, 0.25, 1) * THREE.MathUtils.clamp(Math.cos(diff), 0.3, 1);
        }
      }
      b.speed += (target - b.speed) * Math.min(1, dt * 1.6);
      const dir = dirOf(b.heading, D1);
      b.x += dir.x * b.speed * dt; b.z += dir.z * b.speed * dt;
      // Bump off beaches and rocks instead of sailing through them. Both the middle of the boat
      // and its bow must stay in the water, so the front never pokes up onto the sand.
      if (!input.turn && (b.wx === null)) turnRate.current *= 0.9;
      // Touching land, the ship glides along the coast instead of sticking to it: only the part of
      // its speed heading into the beach is lost, and (unless you're steering) the bow swings
      // round to follow the shore, so tapping a spot behind an island sails round it.
      let hitX = 0, hitZ = 0;
      for (const isle of solids) {
        for (const { at: reach, room } of HULL) {
          const px = b.x + dir.x * reach, pz = b.z + dir.z * reach;
          const sd = shoreDist(isle, px, pz) - room;
          if (sd < 0) {
            const dx = px - isle.x, dz = pz - isle.z, d = Math.hypot(dx, dz) || 1;
            b.x -= (dx / d) * sd; b.z -= (dz / d) * sd;
            hitX += dx / d; hitZ += dz / d;
          }
        }
      }
      if (hitX || hitZ) {
        const hl = Math.hypot(hitX, hitZ), nx = hitX / hl, nz = hitZ / hl;
        const into = -(dir.x * nx + dir.z * nz); // 1 = straight at the beach, 0 = alongside it
        if (into > 0.05) {
          b.speed *= 1 - Math.min(1, dt * 3) * into;
          if (!input.turn) {
            const left = headingTo(-nz, nx), right = headingTo(nz, -nx);
            const aim = Math.abs(wrap(left - b.heading)) < Math.abs(wrap(right - b.heading)) ? left : right;
            b.heading = wrap(b.heading + THREE.MathUtils.clamp(wrap(aim - b.heading), -2.5 * dt, 2.5 * dt));
          }
        }
      }
      // The piers: keep the boat (middle and bow) a hull's width away from the planks.
      for (const p of piers) {
        const ax = p.pierStart.x, az = p.pierStart.z, bx = p.pierEnd.x + p.inward.x * 0.6, bz = p.pierEnd.z + p.inward.z * 0.6;
        const abx = bx - ax, abz = bz - az, len2 = abx * abx + abz * abz;
        for (const { at: reach, room } of HULL) {
          const px = b.x + dir.x * reach, pz = b.z + dir.z * reach;
          const t = THREE.MathUtils.clamp(((px - ax) * abx + (pz - az) * abz) / len2, 0, 1);
          const cx = ax + abx * t, cz = az + abz * t, dx = px - cx, dz = pz - cz, d = Math.hypot(dx, dz) || 0.001;
          const min = room + 0.6;
          if (d < min) { b.x += (dx / d) * (min - d); b.z += (dz / d) * (min - d); b.speed *= 0.5; }
        }
      }
      // Bump into other boats: both bounce, ours glances off at an angle, theirs turns around.
      for (const other of Object.values(traffic)) {
        const dx = b.x - other.x, dz = b.z - other.z, d = Math.hypot(dx, dz) || 0.001, min = other.r + 2.6;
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
      // The edge of the sea is soft: a ship sailing into it swings round and runs along it at full
      // speed, so a ship running from pirates is never pinned there. Steer to turn back in.
      if (r > SEA_BOUND) {
        b.x *= SEA_BOUND / r; b.z *= SEA_BOUND / r;
        const out = (dir.x * b.x + dir.z * b.z) / r;
        if (out > 0 && !input.turn) {
          const along = headingTo(-b.z, b.x), back = headingTo(b.z, -b.x); // the two ways round the rim
          const aim = Math.abs(wrap(along - b.heading)) < Math.abs(wrap(back - b.heading)) ? along : back;
          b.heading = wrap(b.heading + THREE.MathUtils.clamp(wrap(aim - b.heading), -1.6 * dt, 1.6 * dt));
          turnRate.current = 0;
        }
      }
      // Close to a language island's shore: offer to land.
      for (const isle of isles) {
        const sd = shoreDist(isle, b.x, b.z);
        if (ignore.current.has(isle.id)) { if (sd > 26) ignore.current.delete(isle.id); continue; }
        if (sd < 9) { b.speed = 0; b.wx = null; b.wz = null; useVoyage.getState().offerLanding(isle.id); break; }
      }
    } else if (phase !== 'caught' && phase !== 'landing') {
      // Moored: rest at the berth.
      b.x += (dock.berth.x - b.x) * Math.min(1, dt * 3); b.z += (dock.berth.z - b.z) * Math.min(1, dt * 3);
      b.heading += wrap(dock.heading - b.heading) * Math.min(1, dt * 3);
      b.speed = 0;
    } else b.speed *= 0.9;
    shipPose(g, b.x, b.z, b.heading, t, 0, b.speed, turnRate.current);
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
      <mesh geometry={geo} material={painted} castShadow />
      {phase === 'toDock' && !heroNear && (
        <Label position={[0, 14, 0]} zMax={40}>
          <span className="ribbon sway whitespace-nowrap text-sm">Your ship</span>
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
  // The player's own view (camera relative to the ship) from just before pirates boarded, so it can be given back after.
  const before = useRef<THREE.Vector3 | null>(null);
  const want = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, rawDt) => {
    // Easing by elapsed time, not per frame, so the camera keeps up the same on a slow phone as on a fast one.
    const dt = Math.min(rawDt, 0.1), ease = (rate: number) => 1 - Math.exp(-rate * dt);
    const phase = useVoyage.getState().phase;
    const atSea = phase === 'sailing' || phase === 'caught' || phase === 'landing';
    if (!atSea || !controls) { before.current = null; return; }
    const b = live.boat;
    if (phase !== 'caught') {
      const tx = controls.target.x + (b.x - controls.target.x) * ease(5), tz = controls.target.z + (b.z - controls.target.z) * ease(5);
      const dx = tx - controls.target.x, dz = tz - controls.target.z;
      controls.target.x += dx; controls.target.z += dz; camera.position.x += dx; camera.position.z += dz;
      controls.target.y += (0 - controls.target.y) * ease(3);
      // Pirates gone: glide back out to the view the player had before the boarding close-up.
      if (before.current) {
        want.copy(controls.target).add(before.current);
        camera.position.lerp(want, ease(2.2));
        if (camera.position.distanceTo(want) < 0.5) before.current = null;
      }
    } else {
      if (!before.current) before.current = camera.position.clone().sub(controls.target);
      // Boarded: swing round to a low view from the open side, so the pirates' leap across is in plain sight.
      const board = Object.entries(traffic).find(([k, v]) => k.startsWith('pirate') && v.r === 0)?.[1];
      let ox = -Math.sin(b.heading), oz = -Math.cos(b.heading);
      if (board) { const ax = b.x - board.x, az = b.z - board.z, ad = Math.hypot(ax, az) || 1; ox = ax / ad; oz = az / ad; }
      // Close in on the wheel, where the pirates seize the hero.
      const f = dirOf(b.heading, D1), k = ease(1.8), hx = b.x + f.x * (PLAYER_SHIP.wheel - 0.7), hz = b.z + f.z * (PLAYER_SHIP.wheel - 0.7);
      const want = { x: hx + ox * 20 + f.x * 6, y: 9, z: hz + oz * 20 + f.z * 6 };
      camera.position.x += (want.x - camera.position.x) * k; camera.position.y += (want.y - camera.position.y) * k; camera.position.z += (want.z - camera.position.z) * k;
      const kt = ease(5.4);
      controls.target.x += (hx - controls.target.x) * kt; controls.target.z += (hz - controls.target.z) * kt;
      controls.target.y += (2 - controls.target.y) * k;
    }
    controls.update();
  });
  return null;
}

// ───────────── Pirates ─────────────

interface Ship {
  x: number; z: number; heading: number; speed: number; turn: number;
  mode: 'anchor' | 'hunt' | 'chase' | 'flee' | 'home' | 'board' | 'fight';
  timer: number; tx: number; tz: number; cool: number; home: { x: number; z: number };
  /** Boarding the player: seconds since the catch, which side the player is on, seconds since letting them go. */
  board: { t: number; side: number; out: number | null } | null;
  /**
   * At war with another cove's ship (src/game/pirateWar.ts): which one, hits it can still take,
   * seconds until the guns are loaded, how long the fight has lasted, whether it is defending its
   * own waters, and whether its enemy was chasing the player when the fight began.
   */
  war: { foe: number; hp: number; reload: number; t: number; home: boolean; rescue: boolean } | null;
  /** Seconds before it picks another fight, and left limping home in smoke after losing one. */
  feud: number; limp: number;
  /** Rocking from a cannonball strike (fades away), and seconds of the crew's victory cheer. */
  kick: number; cheer: number;
  /** Seconds into the current chase. */
  chaseT: number;
}

/**
 * One pirate on foot. Island pirates (`ship` -1) stroll around their camp, in the cove's own frame.
 * Ship pirates walk the deck in their ship's own frame, and leap across when the ship boards you.
 */
interface Crew {
  cove: number; ship: number; slot: number; variant: 0 | 1;
  x: number; y: number; z: number; tx: number; tz: number; wait: number; yaw: number; step: number; moving: boolean;
}

const LEAP = 0.9;                        // seconds in the air
const leapAt = (j: number) => 0.6 + j * 0.35;   // when each boarder jumps, after the catch
const RUSH = 0.8;                         // seconds to rush from where they land to the hero
const LETGO = 0.6;                        // seconds to let go and get back to where they landed
/**
 * Where each boarder ends up around the hero at the wheel (player's ship frame): the two crew
 * grab an arm each, the captain stands in front with his cutlass up.
 */
const SEIZE: [number, number, number][] = [
  [PLAYER_SHIP.wheel + 0.1, PLAYER_SHIP.aftDeck, 0.95],
  [PLAYER_SHIP.wheel - 0.75, PLAYER_SHIP.aftDeck, 0.5],
  [PLAYER_SHIP.wheel - 0.75, PLAYER_SHIP.aftDeck, -0.5],
];
/** Where the boarders land on the player's deck (ship frame). */
const LANDING: [number, number][] = [[1.5, 0.9], [-2.1, -0.8], [0.5, -1.0]];
/** Where each of the galleon's crew waits at the rail before leaping (ship frame, x along the deck). */
const RAIL_X = [-2.5, 0.8, 3.6];
/** The galleon's guns along each side (ship frame, x along the deck): the same places as in kit.ts. */
const GUN_X = [-4.5, -2.2, 0.8, 3.2, 5.6];
const CAMP_Y = 0.27;                     // the camp ground's height

/** Somewhere to stroll to around the campfire, clear of the shack, the chest and the flagpole. */
function campSpot(): { x: number; z: number } {
  for (let k = 0; k < 20; k++) {
    const a = Math.random() * Math.PI * 2, d = 3 + Math.random() * 8.5, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x + 7) < 4.6 && Math.abs(z - 6) < 3.9) continue;
    if (Math.hypot(x - 3.5, z - 3.2) < 1.8 || Math.hypot(x - 7, z + 6) < 1.2 || Math.abs(x + 2.6) < 1.2 && Math.abs(z - 7.7) < 1.4) continue;
    return { x, z };
  }
  return { x: 3, z: -3 };
}

/** The rocky island under a pirate camp, following the cove's real coastline (the one boats bump into). */
function coveGround(c: Isle) {
  const N = 72, rings = [
    { k: 0.85, add: 0, y: CAMP_Y - 0.02, color: '#d2b98c' },
    { k: 1, add: 1.5, y: -0.45, color: '#c4a77a' },
    { k: 1, add: BEACH, y: -1.3, color: '#a88d66' },
    { k: 1, add: BEACH + 6, y: -3.6, color: '#8a7556' },
  ];
  const pos: number[] = [0, CAMP_Y, 0], col: number[] = [], idx: number[] = [];
  const tc = new THREE.Color('#d6bd8e'); col.push(tc.r, tc.g, tc.b);
  for (const r of rings) {
    const rc = new THREE.Color(r.color);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, d = shoreAt(c, a) * r.k + r.add;
      pos.push(Math.cos(a) * d, r.y, Math.sin(a) * d); col.push(rc.r, rc.g, rc.b);
    }
  }
  const at = (ring: number, i: number) => 1 + ring * N + (i % N);
  for (let i = 0; i < N; i++) idx.push(0, at(0, i + 1), at(0, i));
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) {
    idx.push(at(r, i), at(r, i + 1), at(r + 1, i));
    idx.push(at(r, i + 1), at(r + 1, i + 1), at(r + 1, i));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Pirates({ painted, solids }: { painted: THREE.Material; solids: Isle[] }) {
  const geo = useMemo(() => pirateShip().body, []);
  const camp = useMemo(() => pirateCamp().body, []);
  const grounds = useMemo(() => COVES.map(coveGround), []);
  const bodies = useMemo(() => [pirateBody(0).body, pirateBody(1).body], []);
  const leg = useMemo(() => pirateLeg().body, []);
  const palm = useMemo(() => palmTree(), []);
  const rock = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5b5650', roughness: 1, flatShading: true }), []);

  const ships = useRef<Ship[]>(COVES.map((c, i) => {
    // Anchored just off the cove's seaward shore.
    const ang = Math.atan2(c.z, c.x), d = shoreAt(c, ang - 0) + BEACH + 17;
    const hx = c.x + Math.cos(ang) * d, hz = c.z + Math.sin(ang) * d;
    return { x: hx, z: hz, heading: ang + Math.PI / 2, speed: 0, turn: 0, mode: 'anchor', timer: 1 + i * 1.5, tx: hx, tz: hz, cool: 0, home: { x: hx, z: hz }, board: null,
      war: null, feud: 10 + i * 4, limp: 0, kick: 0, cheer: 0, chaseT: 0 };
  }));
  // Three pirates around every camp, three aboard every ship (the captain at the helm).
  const crew = useRef<Crew[]>(COVES.flatMap((_, i) => [
    ...[0, 1, 2].map((j): Crew => { const p = campSpot(); return { cove: i, ship: -1, slot: j, variant: j === 2 ? 1 : 0, x: p.x, y: CAMP_Y, z: p.z, tx: p.x, tz: p.z, wait: Math.random() * 3, yaw: 0, step: Math.random() * 6, moving: false }; }),
    ...[0, 1, 2].map((j): Crew => ({ cove: -1, ship: i, slot: j, variant: j === 0 ? 1 : 0, x: j ? -4 + j * 3 : PIRATE_SHIP.aftFrom + 3, y: j ? PIRATE_SHIP.deck : PIRATE_SHIP.aftDeck, z: j === 1 ? 1.9 : j === 2 ? -1.9 : 0, tx: j === 1 ? 6 : -5, tz: 0, wait: Math.random() * 2, yaw: 0, step: 0, moving: false })),
  ]));
  const counts = useMemo(() => [crew.current.filter(c => c.variant === 0).length, crew.current.filter(c => c.variant === 1).length], []);
  const shipRefs = useRef<(THREE.Group | null)[]>([]);
  const bodyRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const legRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const palmRef = useRef<THREE.InstancedMesh>(null);

  // The scenery on every cove stands still: rocks and palms are placed once.
  const ROCKS = 14, PALMS = 4;
  useEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    COVES.forEach((c, i) => {
      for (let k = 0; k < ROCKS; k++) {
        const a = k * 0.45 + i * 1.3 + (k % 2) * 0.2, d = c.r * (0.52 + (k % 4) * 0.11), s = (2 + (k % 3) * 1.2) * 1.5 * (k === 0 ? 1.8 : 1);
        m.compose(new THREE.Vector3(c.x + Math.cos(a) * d, s * 0.4, c.z + Math.sin(a) * d), q.setFromEuler(e.set(k, k * 2, 0)), new THREE.Vector3(s, s * 1.35, s));
        rockRef.current?.setMatrixAt(i * ROCKS + k, m);
      }
      for (let k = 0; k < PALMS; k++) {
        const a = i + k * 1.7 + 0.4, d = c.r * (0.3 + (k % 2) * 0.08), s = 2.4 + (k % 3) * 0.3;
        m.compose(new THREE.Vector3(c.x + Math.cos(a) * d, CAMP_Y - 0.1, c.z + Math.sin(a) * d), q.setFromEuler(e.set(0, a * 3, 0)), new THREE.Vector3(s, s, s));
        palmRef.current?.setMatrixAt(i * PALMS + k, m);
      }
    });
    if (rockRef.current) rockRef.current.instanceMatrix.needsUpdate = true;
    if (palmRef.current) palmRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  const tmp = useMemo(() => ({
    m: new THREE.Matrix4(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), hero: new THREE.Vector3(),
    a: new THREE.Vector3(), b: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1), up: new THREE.Vector3(0, 1, 0), side: new THREE.Vector3(1, 0, 0),
    player: new THREE.Object3D(), from: new THREE.Vector3(), to: new THREE.Vector3(),
  }), []);
  const guns = useRef<Guns | null>(null);
  // Development builds only: tests can fire the guns.
  useEffect(() => { if (process.env.NODE_ENV !== 'production') Object.assign((window as unknown as { __bbVoyage?: object }).__bbVoyage ?? {}, { guns }); }, []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const t = clock.elapsedTime, phase = useVoyage.getState().phase, b = live.boat;
    // The pirate hunter: pirates who spot this hero turn tail and run.
    const st = useProgress.getState();
    const hunter = st.wearing?.character === 'char-hunter' && (st.shop ?? []).includes('char-hunter');
    const all = ships.current;
    // Pirate wars: a ship that sails into another cove's waters (chasing the player, or raiding)
    // is an intruder, and that cove's ship comes out to fight it.
    all.forEach((s, i) => {
      if ((s.mode !== 'chase' && s.mode !== 'hunt') || s.feud > 0 || s.limp > 0) return;
      const j = turfOf(s.x, s.z, i, COVES);
      const o = all[j];
      if (!o || o.mode === 'board' || o.mode === 'fight' || o.limp > 0) return;
      const rescue = s.mode === 'chase' && phase === 'sailing';
      s.mode = 'fight'; s.war = { foe: j, hp: WAR_HP, reload: 1 + Math.random(), t: 0, home: false, rescue };
      o.mode = 'fight'; o.war = { foe: i, hp: WAR_HP, reload: 1.5 + Math.random(), t: 0, home: true, rescue };
    });
    let anyChase = false;
    all.forEach((s, i) => {
      s.cool = Math.max(0, s.cool - dt); s.feud = Math.max(0, s.feud - dt); s.cheer = Math.max(0, s.cheer - dt);
      const toBoat = Math.hypot(b.x - s.x, b.z - s.z);
      if (s.mode !== 'board' && s.mode !== 'fight') {
        if (hunter && phase === 'sailing' && toBoat < SPOT && s.mode !== 'flee') s.mode = 'flee';
        if (!hunter && phase === 'sailing' && s.cool === 0 && s.limp === 0 && s.mode !== 'chase' && s.mode !== 'flee' && toBoat < SPOT) { s.mode = 'chase'; s.chaseT = 0; }
        if (s.mode === 'chase' && (hunter || phase !== 'sailing' || toBoat > LOSE || s.chaseT > CHASE_MAX)) { s.mode = 'home'; s.cool = 6; }
        if (s.mode === 'flee' && (phase !== 'sailing' || toBoat > LOSE)) { s.mode = 'home'; s.cool = 6; }
      }
      let speed = PIRATE_PATROL;
      if (s.mode === 'anchor') {
        speed = 0; s.timer -= dt;
        if (s.timer <= 0) {
          if (s.feud === 0 && Math.random() < 0.3) {
            // A raid: round the outside of the ring into a neighbouring cove's waters, spoiling for a fight.
            const j = (i + (Math.random() < 0.5 ? 1 : COVES.length - 1)) % COVES.length;
            const ac = Math.atan2(COVES[j].z, COVES[j].x), ah = Math.atan2(COVES[i].z, COVES[i].x);
            const a = ac + Math.sign(wrap(ah - ac)) * 0.26, r = Math.hypot(COVES[j].x, COVES[j].z) + 34;
            s.tx = Math.cos(a) * r; s.tz = Math.sin(a) * r;
          } else {
            // Off hunting: a trip somewhere within reach of the cove.
            const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 150;
            s.tx = s.home.x + Math.cos(a) * d; s.tz = s.home.z + Math.sin(a) * d;
            const r = Math.hypot(s.tx, s.tz); if (r > MAP_BOUND - 12) { s.tx *= (MAP_BOUND - 12) / r; s.tz *= (MAP_BOUND - 12) / r; }
          }
          s.mode = 'hunt';
        }
      } else if (s.mode === 'fight' && s.war) {
        const w = s.war, o = all[w.foe];
        w.t += dt;
        if (o.mode !== 'fight' || o.war?.foe !== i || w.t > WAR_MAX) endWar(s, null);
        else {
          // Circle the middle of the fight, both the same way round, so they pass broadside to broadside.
          const mx = (s.x + o.x) / 2, mz = (s.z + o.z) / 2, gap = Math.hypot(o.x - s.x, o.z - s.z);
          const a = Math.atan2(s.z - mz, s.x - mx) + 0.6;
          s.tx = mx + Math.cos(a) * 21; s.tz = mz + Math.sin(a) * 21;
          speed = gap > 60 ? PIRATE_CHASE : PIRATE_PATROL;
          w.reload -= dt;
          if (w.reload <= 0 && gap < WAR_RANGE) { w.reload = reloadTime(Math.random()); broadside(i, w.foe, w.home); }
        }
      } else if (s.mode === 'chase') {
        anyChase = true; s.chaseT += dt; speed = chaseSpeed(toBoat, PIRATE_CHASE); s.tx = b.x; s.tz = b.z;
        // Only one galleon boards: if two close in on the same frame, the second is too late.
        // (`phase` was read before the loop, so ask the store whether someone already caught us.)
        if (toBoat < CATCH && useVoyage.getState().phase === 'sailing') {
          useVoyage.getState().caught(COVES[i]?.name);
          // Come alongside on whichever side we caught them from, and board.
          const sx = Math.sin(b.heading), sz = Math.cos(b.heading);
          s.mode = 'board'; s.board = { t: 0, side: Math.sign((s.x - b.x) * sx + (s.z - b.z) * sz) || 1, out: null };
        }
      } else if (s.mode === 'flee') {
        // Straight away from the hero, as fast as the sails allow.
        speed = PIRATE_CHASE * 1.05;
        const ax = s.x - b.x, az = s.z - b.z, ad = Math.hypot(ax, az) || 1;
        s.tx = s.x + (ax / ad) * 80; s.tz = s.z + (az / ad) * 80;
        const r = Math.hypot(s.tx, s.tz); if (r > SEA_BOUND - 12) { s.tx *= (SEA_BOUND - 12) / r; s.tz *= (SEA_BOUND - 12) / r; }
      } else if (s.mode === 'home') { s.tx = s.home.x; s.tz = s.home.z; }
      if (s.limp > 0) {
        // Beaten: limping home under half sail, smoke still pouring off the deck.
        s.limp = Math.max(0, s.limp - dt); speed *= 0.55;
        const g = shipRefs.current[i];
        if (g && Math.floor(t * 3 + i * 0.37) !== Math.floor((t - dt) * 3 + i * 0.37)) { tmp.v.set(-2, PIRATE_SHIP.deck + 1.2, 0).applyMatrix4(g.matrix); guns.current?.smoke(tmp.v.x, tmp.v.y, tmp.v.z); }
      }

      if (s.mode === 'board' && s.board) {
        const bd = s.board;
        if (phase === 'caught') bd.t += dt;
        else if (phase === 'idle') { endBoarding(s, i); }
        else { bd.out = (bd.out ?? 0) + dt; if (bd.out > LETGO + 0.3 * 2 + LEAP + 0.3) endBoarding(s, i); }
        // Hold alongside the player's ship, a little aft, matching its course.
        const sx = Math.sin(b.heading), sz = Math.cos(b.heading), f = dirOf(b.heading, D1), gap = PLAYER_SHIP.B / 2 + PIRATE_SHIP.B / 2 + 1.6;
        const ax = b.x + sx * bd.side * gap - f.x * 2, az = b.z + sz * bd.side * gap - f.z * 2, k = Math.min(1, dt * 1.6);
        s.speed = Math.hypot(ax - s.x, az - s.z) / Math.max(dt, 1e-3) * k;
        s.x += (ax - s.x) * k; s.z += (az - s.z) * k;
        s.heading = wrap(s.heading + wrap(b.heading - s.heading) * Math.min(1, dt * 2));
        s.turn = 0;
      } else {
        const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz);
        if (speed > 0 && d > 3) {
          const diff = wrap(headingTo(dx, dz) - s.heading), step = THREE.MathUtils.clamp(diff, -1.2 * dt, 1.2 * dt);
          s.heading = wrap(s.heading + step); s.turn = -step / Math.max(dt, 1e-4);
          s.speed += (speed - s.speed) * Math.min(1, dt * 1.2);
          const dir = dirOf(s.heading, D2);
          s.x += dir.x * s.speed * dt; s.z += dir.z * s.speed * dt;
          // Keep the whole galleon (stern, middle and bow) in the water.
          for (const isle of solids) for (const [reach, room] of [[-9, 2.5], [0, 3.8], [10, 1.5]] as const) {
            const px = s.x + dir.x * reach, pz = s.z + dir.z * reach, sd = shoreDist(isle, px, pz) - room;
            if (sd < 0) { const ox = px - isle.x, oz = pz - isle.z, od = Math.hypot(ox, oz) || 1; s.x -= (ox / od) * sd; s.z -= (oz / od) * sd; }
          }
        } else {
          s.speed *= 0.95; s.turn = 0;
          if (s.mode === 'hunt') s.mode = 'home';
          else if (s.mode === 'home' && d <= 3) { s.mode = 'anchor'; s.timer = 3 + Math.random() * 5; } // a short rest, then out again
        }
      }
      const key = `pirate${i}`;
      if (traffic[key]?.bumped && s.mode !== 'chase' && s.mode !== 'board' && s.mode !== 'fight') { s.heading = wrap(s.heading + Math.PI); s.mode = 'home'; }
      traffic[key] = { x: s.x, z: s.z, r: s.mode === 'board' ? 0 : SHIP_R, bumped: false };
      const g = shipRefs.current[i];
      if (g) {
        shipPose(g, s.x, s.z, s.heading, t, i, s.speed, s.turn, 1.6);
        // Struck by a cannonball: the whole galleon shudders and rolls, then settles.
        if (s.kick > 0.01) { g.rotation.x += Math.sin(t * 26) * s.kick * 0.09; s.kick *= Math.exp(-dt * 2.2); }
        g.updateMatrix();
      }
    });
    useVoyage.getState().setChased(anyChase);
    // Every fight going on (for the sea chart), and the nearest one in sight of the player (for the HUD).
    wars.length = 0;
    let near: War | null = null, nearD = 340;
    all.forEach((s, i) => {
      if (s.mode !== 'fight' || !s.war || s.war.home) return;
      const o = all[s.war.foe], mx = (s.x + o.x) / 2, mz = (s.z + o.z) / 2, d = Math.hypot(mx - b.x, mz - b.z);
      wars.push({ x: mx, z: mz });
      if (d < nearD) { nearD = d; near = { home: COVES[s.war.foe].name, raider: COVES[i].name, rescue: s.war.rescue }; }
    });
    useVoyage.getState().setWar(phase === 'sailing' ? near : null);

    // ── The crews ──
    const P = tmp.player;
    shipPose(P, b.x, b.z, b.heading, t, 0, b.speed, 0);
    P.updateMatrix();
    const hero = tmp.hero.set(PLAYER_SHIP.wheel - 0.7, PLAYER_SHIP.aftDeck, 0).applyMatrix4(P.matrix);
    const used = [0, 0];
    let held = 0;
    crew.current.forEach((c, n) => {
      let stride = 0, yaw = c.yaw, air = 0;
      const pos = tmp.v;
      if (c.ship < 0) {
        // On the island: stroll from spot to spot, pausing to warm up by the fire.
        const cv = COVES[c.cove];
        const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
        if (d > 0.2) { c.x += (dx / d) * 1.5 * dt; c.z += (dz / d) * 1.5 * dt; yaw = Math.atan2(dx, dz); stride = 1; }
        else { c.wait -= dt; yaw = Math.atan2(-c.x, -c.z); if (c.wait <= 0) { const p = campSpot(); c.tx = p.x; c.tz = p.z; c.wait = 2 + Math.random() * 4; } }
        pos.set(cv.x + c.x, CAMP_Y, cv.z + c.z);
      } else {
        const s = ships.current[c.ship], g = shipRefs.current[c.ship];
        if (!g) return;
        const bd = s.board;
        let u = 0;
        if (bd) {
          // Boarding: line up at the rail facing the player, then leap across.
          const railZ = Math.sign(tmp.a.set(b.x - s.x, 0, b.z - s.z).dot(tmp.b.set(Math.sin(s.heading), 0, Math.cos(s.heading)))) || 1;
          const rx = RAIL_X[c.slot], rz = railZ * (PIRATE_SHIP.B / 2 - 0.6), k = Math.min(1, dt * 3);
          c.x += (rx - c.x) * k; c.z += (rz - c.z) * k; c.y += (PIRATE_SHIP.deck + 0.8 - c.y) * k;
          const uIn = THREE.MathUtils.clamp((bd.t - leapAt(c.slot)) / LEAP, 0, 1);
          const uOut = bd.out === null ? 0 : THREE.MathUtils.clamp((bd.out - LETGO - c.slot * 0.3) / LEAP, 0, 1);
          u = Math.min(uIn, 1 - uOut);
          yaw = s.heading + (railZ > 0 ? 0 : Math.PI);
        } else if (s.war && c.slot) {
          // At war: the crew man the guns on the side facing the enemy.
          const o = ships.current[s.war.foe];
          const railZ = Math.sign(tmp.a.set(o.x - s.x, 0, o.z - s.z).dot(tmp.b.set(Math.sin(s.heading), 0, Math.cos(s.heading)))) || 1, k = Math.min(1, dt * 3);
          c.x += (RAIL_X[c.slot] - c.x) * k; c.z += (railZ * (PIRATE_SHIP.B / 2 - 0.9) - c.z) * k; c.y = PIRATE_SHIP.deck;
          yaw = s.heading + (railZ > 0 ? 0 : Math.PI);
        } else {
          // Ordinary duty: the captain at the helm, the others pacing the deck.
          if (c.slot === 0) {
            c.x += (PIRATE_SHIP.aftFrom + 3 - c.x) * Math.min(1, dt * 2); c.z *= 1 - Math.min(1, dt * 2); c.y = PIRATE_SHIP.aftDeck;
            yaw = s.heading + Math.PI / 2 + Math.sin(t * 0.35 + c.ship) * 0.9;
          } else {
            c.y = PIRATE_SHIP.deck; c.z += ((c.slot === 1 ? 1.9 : -1.9) - c.z) * Math.min(1, dt * 2);
            const dx = c.tx - c.x;
            if (Math.abs(dx) > 0.2) { c.x += Math.sign(dx) * 1.3 * dt; yaw = s.heading + (dx > 0 ? Math.PI / 2 : -Math.PI / 2); stride = 1; }
            else { c.wait -= dt; yaw = s.heading + (c.slot === 1 ? 0 : Math.PI); if (c.wait <= 0) { c.tx = c.tx > 0 ? -5 : 6; c.wait = 1 + Math.random() * 3; } }
          }
        }
        const start = tmp.a.set(c.x, c.y, c.z).applyMatrix4(g.matrix);
        if (u <= 0) { pos.copy(start); if (s.cheer > 0) pos.y += Math.abs(Math.sin(t * 9 + c.slot * 1.3)) * 0.45; }
        else {
          const [lx, lz] = LANDING[c.slot];
          const end = tmp.b.set(lx, PLAYER_SHIP.deck, lz).applyMatrix4(P.matrix);
          if (u >= 1 && bd) {
            // Aboard: rush up to the wheel and seize the hero, then (once answered) let go and head back.
            const rush = THREE.MathUtils.clamp((bd.t - leapAt(c.slot) - LEAP - 0.15) / RUSH, 0, 1);
            const free = bd.out === null ? 0 : THREE.MathUtils.clamp(bd.out / LETGO, 0, 1);
            const k = rush * (1 - free), e = k * k * (3 - 2 * k);
            const [sx, sy, sz] = SEIZE[c.slot];
            pos.set(lx + (sx - lx) * e, PLAYER_SHIP.deck + (sy - PLAYER_SHIP.deck) * e, lz + (sz - lz) * e).applyMatrix4(P.matrix);
            const moving = (rush > 0 && rush < 1 && bd.out === null) || (bd.out !== null && free < 1 && rush > 0);
            if (moving) {
              stride = 1;
              const to = bd.out === null ? tmp.b.set(sx, sy, sz) : tmp.b.set(lx, PLAYER_SHIP.deck, lz);
              to.applyMatrix4(P.matrix);
              yaw = Math.atan2(to.x - pos.x, to.z - pos.z);
            } else yaw = Math.atan2(hero.x - pos.x, hero.z - pos.z);
            // Holding on: tugging with the hero's struggle; the captain bounces, cutlass high.
            if (c.slot) { const tug = Math.sin(t * 15 + c.slot) * 0.04 * e; pos.x += tug; pos.z -= tug; }
            else pos.y += Math.abs(Math.sin(t * 5)) * 0.06;
            if (c.slot && bd.out === null && phase === 'caught') held = Math.max(held, e);
            if (c.slot && bd.out !== null) held = Math.max(held, e);
          } else if (u >= 1) {
            pos.copy(end);
            yaw = Math.atan2(hero.x - pos.x, hero.z - pos.z);
          } else {
            const e = u * u * (3 - 2 * u);
            pos.copy(start).lerp(end, e); pos.y += 3.2 * 4 * u * (1 - u); air = 1;
            yaw = Math.atan2(end.x - start.x, end.z - start.z) + (bd?.out != null ? Math.PI : 0);
          }
        }
      }
      c.yaw = yaw;
      if (stride) c.step += dt * 7;
      // Body.
      const bob = stride ? Math.abs(Math.sin(c.step)) * 0.05 : Math.sin(t * 2 + n) * 0.01;
      tmp.q.setFromAxisAngle(tmp.up, yaw);
      tmp.m.compose(tmp.w.set(pos.x, pos.y + bob, pos.z), tmp.q, tmp.one);
      const bi = used[c.variant]++;
      bodyRefs.current[c.variant]?.setMatrixAt(bi, tmp.m);
      // Legs: swinging while walking, tucked up mid-leap.
      for (const sideK of [-1, 1]) {
        const swing = air ? sideK * 0.5 - 0.3 : sideK * Math.sin(c.step) * 0.55 * stride;
        tmp.q2.setFromAxisAngle(tmp.side, swing);
        const hip = tmp.w.set(sideK * 0.1, 0.9, 0).applyQuaternion(tmp.q).add(pos);
        hip.y += bob;
        tmp.m.compose(hip, tmp.q3.copy(tmp.q).multiply(tmp.q2), tmp.one);
        legRef.current?.setMatrixAt(n * 2 + (sideK > 0 ? 1 : 0), tmp.m);
      }
    });
    grip.held += (held - grip.held) * Math.min(1, dt * 8);
    bodyRefs.current.forEach(m => { if (m) m.instanceMatrix.needsUpdate = true; });
    if (legRef.current) legRef.current.instanceMatrix.needsUpdate = true;
  });

  /**
   * Ship `i` fires a broadside at ship `foe`: three guns one after another from the side facing
   * it, aimed where it will be when the balls arrive. If the broadside hits, one ball strikes home.
   */
  function broadside(i: number, foe: number, home: boolean) {
    const s = ships.current[i], o = ships.current[foe], g = shipRefs.current[i], fire = guns.current;
    if (!g || !fire) return;
    const sx = Math.sin(s.heading), sz = Math.cos(s.heading), side = Math.sign((o.x - s.x) * sx + (o.z - s.z) * sz) || 1;
    const hit = Math.random() < hitChance(home), od = dirOf(o.heading, D2);
    for (let k = 0; k < 3; k++) {
      const from = tmp.from.set(GUN_X[k * 2 % GUN_X.length] + Math.random() * 0.6, PIRATE_SHIP.deck + 0.55, side * (PIRATE_SHIP.B / 2 + 0.3)).applyMatrix4(g.matrix);
      const lead = 0.7 + Math.hypot(o.x - from.x, o.z - from.z) / 70 + k * 0.16;
      const strike = hit && k === 1;
      const aim = tmp.to.set(o.x + od.x * o.speed * lead, SEA, o.z + od.z * o.speed * lead);
      if (strike) aim.set(aim.x + od.x * (Math.random() - 0.5) * 10, SEA + PIRATE_SHIP.deck + 0.8, aim.z + od.z * (Math.random() - 0.5) * 10);
      else { const a = Math.random() * Math.PI * 2, m = 7 + Math.random() * 9; aim.x += Math.cos(a) * m; aim.z += Math.sin(a) * m; }
      fire.fire(from, aim, strike, k * 0.16, strike ? () => struck(foe) : undefined);
    }
  }

  /** A cannonball strikes ship `v`: it rocks, and if that was its last hit it gives up the fight. */
  function struck(v: number) {
    const s = ships.current[v];
    if (s.mode !== 'fight' || !s.war) return;
    s.kick = 1; s.war.hp -= 1;
    if (s.war.hp > 0) return;
    const winner = ships.current[s.war.foe];
    endWar(s, false);
    if (winner.mode === 'fight' && winner.war?.foe === v) endWar(winner, true);
  }

  /** The fight is over: won, lost (limp home, smoking) or called off (null). Either way, home, and no more fights for a while. */
  function endWar(s: Ship, won: boolean | null) {
    s.war = null; s.mode = 'home'; s.cool = Math.max(s.cool, 20);
    s.feud = won === false ? 70 : 35;
    if (won === false) s.limp = 22;
    if (won) s.cheer = 4;
  }

  /** Done boarding: the crew are back aboard; sail home and leave this player alone for a while. */
  function endBoarding(s: Ship, i: number) {
    s.board = null; s.mode = 'home'; s.cool = 25;
    crew.current.filter(c => c.ship === i).forEach(c => { c.tx = c.slot === 1 ? 6 : -5; c.wait = 1; });
  }

  return (
    <>
      {COVES.map((c, i) => (
        <group key={c.id}>
          {/* The hideout: a rocky island with the pirates' camp in the middle */}
          <mesh geometry={grounds[i]} material={painted} position={[c.x, 0, c.z]} receiveShadow />
          <mesh geometry={camp} material={painted} position={[c.x, CAMP_Y, c.z]} castShadow receiveShadow />
          <Label position={[c.x, 26, c.z]} zMax={30}>
            <span className="font-game flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#140b05] bg-[#2a201a] px-2.5 py-1 text-sm text-[#f4efe4] shadow-[3px_4px_0_rgba(0,0,0,0.5)]">
              <Skull size={18} />{c.name}
            </span>
          </Label>
        </group>
      ))}
      <instancedMesh ref={rockRef} args={[rock, rockMat, COVES.length * ROCKS]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={palmRef} args={[palm, painted, COVES.length * PALMS]} castShadow frustumCulled={false} />
      {ships.current.map((_, i) => (
        <group key={i} ref={el => { shipRefs.current[i] = el; }}>
          <mesh geometry={geo} material={painted} castShadow />
        </group>
      ))}
      {/* Every pirate in three draw calls: two kinds of body and one set of legs. */}
      {bodies.map((g, k) => <instancedMesh key={k} ref={el => { bodyRefs.current[k] = el; }} args={[g, painted, counts[k]]} castShadow frustumCulled={false} />)}
      <instancedMesh ref={legRef} args={[leg, painted, crew.current.length * 2]} castShadow frustumCulled={false} />
      <Cannons api={guns} sea={SEA} />
    </>
  );
}
