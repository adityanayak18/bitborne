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
import { resolveWearing, shopItem } from '@/game/shop';
import { input, live, traffic, useVoyage } from '@/game/voyage';
import { boat } from './kit';
import { Label } from './Label';
import { COVES, dockOf, HUB_ISLE, type Isle, MAP_BOUND, shoreAt, shoreDist } from './world';

export interface AdventureProps {
  isles: Isle[];               // the language islands
  home: string;                // the island the hero is on
  name: string;                // the hero's name (the player's nickname)
  color: string;               // the hero's shirt (the player's accent)
  painted: THREE.Material;     // the shared vertex-coloured material
  onBoat: () => void;          // tapped the boat while just walking around
}

const WALK = 9;        // hero speed, units per second
const SAIL = 22;       // boat top speed
const PIRATE_PATROL = 8;
const PIRATE_CHASE = 16.5;
const SPOT = 46;       // pirates notice you within this distance
const LOSE = 80;       // and give up beyond this one
const CATCH = 5.5;

const dirOf = (h: number) => new THREE.Vector3(Math.cos(h), 0, -Math.sin(h));
const headingTo = (dx: number, dz: number) => Math.atan2(-dz, dx);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export default function Adventure({ isles, home, name, color, painted, onBoat }: AdventureProps) {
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
      const at = cameByBoat || lastHome.current !== null ? dock.pierStart : new THREE.Vector3(homeIsle.x, 0, homeIsle.z).add(dock.inward.clone().multiplyScalar(8));
      live.hero.x = at.x; live.hero.z = at.z; live.hero.tx = null; live.hero.tz = null; live.hero.aboard = false;
      live.boat.x = dock.berth.x; live.boat.z = dock.berth.z; live.boat.heading = dock.heading; live.boat.speed = 0; live.boat.wx = null; live.boat.wz = null;
    }
    live.hero.island = home;
    lastHome.current = home;
  }, [home, homeIsle, dock]);

  // Phase changes that move things around.
  useEffect(() => {
    if (!dock) return;
    if (phase === 'toDock') { live.hero.tx = dock.pierEnd.x; live.hero.tz = dock.pierEnd.z; }
    if (phase === 'sailing') { live.hero.aboard = true; window.dispatchEvent(new Event('bb-turn-stop')); }
    if (phase === 'idle' && live.hero.aboard) {
      // Turned back without landing: sail home instantly and step onto the pier.
      live.hero.aboard = false;
      live.hero.x = dock.pierStart.x; live.hero.z = dock.pierStart.z; live.hero.tx = null; live.hero.tz = null;
      live.boat.x = dock.berth.x; live.boat.z = dock.berth.z; live.boat.heading = dock.heading; live.boat.speed = 0; live.boat.wx = null; live.boat.wz = null;
    }
  }, [phase, dock]);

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
      <Hero name={name} color={color} homeIsle={homeIsle} dock={dock} />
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

function Hero({ name, color, homeIsle, dock }: { name: string; color: string; homeIsle: Isle; dock: ReturnType<typeof dockOf> }) {
  const root = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Mesh>(null), legR = useRef<THREE.Mesh>(null), armL = useRef<THREE.Mesh>(null), armR = useRef<THREE.Mesh>(null);
  const shirt = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), [color]);
  useEffect(() => { shirt.color.set(color); }, [shirt, color]);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f1c49a', roughness: 0.8 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.9 }), []);
  const rawWear = useProgress(s => s.wearing), owned = useProgress(s => s.shop);
  const wearing = useMemo(() => resolveWearing(rawWear, owned ?? []), [rawWear, owned]);
  const hatItem = shopItem(wearing.hat)!;
  const hat = useMemo(() => new THREE.MeshStandardMaterial({ color: hatItem.color, roughness: hatItem.id === 'hat-crown' ? 0.35 : 0.7, metalness: hatItem.id === 'hat-crown' ? 0.6 : 0 }), [hatItem]);
  const bag = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a5a2c', roughness: 0.9 }), []);
  const facing = useRef(0);

  // Is a spot walkable: dry land on the home island, or the pier boards.
  const onPier = (x: number, z: number) => {
    const a = dock.pierStart, b = dock.pierEnd, abx = b.x - a.x, abz = b.z - a.z;
    const t = THREE.MathUtils.clamp(((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz), 0, 1);
    return Math.hypot(x - (a.x + abx * t), z - (a.z + abz * t)) < 1.6;
  };
  const walkable = (x: number, z: number) => shoreDist(homeIsle, x, z) < -2.2 || onPier(x, z);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const g = root.current; if (!g) return;
    const h = live.hero, t = clock.elapsedTime;
    let moving = false;
    if (h.aboard) {
      // Ride in the boat, standing at the stern.
      const back = dirOf(live.boat.heading).multiplyScalar(-0.9);
      g.position.set(live.boat.x + back.x, -0.15 + Math.sin(t * 1.4) * 0.12, live.boat.z + back.z);
      facing.current = Math.PI / 2 + live.boat.heading;
    } else if (h.tx !== null && h.tz !== null) {
      const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz);
      if (d < 0.25) { h.tx = null; h.tz = null; }
      else {
        const step = Math.min(d, WALK * dt), nx = h.x + (dx / d) * step, nz = h.z + (dz / d) * step;
        if (walkable(nx, nz) || !walkable(h.x, h.z)) { h.x = nx; h.z = nz; moving = true; facing.current = Math.atan2(dx, dz); }
        else { h.tx = null; h.tz = null; }
      }
      g.position.set(h.x, onPier(h.x, h.z) && shoreDist(homeIsle, h.x, h.z) > -2.5 ? 0.15 : 0.05, h.z);
      // Reached the boat while a voyage is waiting: time for the unlock question.
      if (useVoyage.getState().phase === 'toDock' && Math.hypot(h.x - dock.pierEnd.x, h.z - dock.pierEnd.z) < 2.2) useVoyage.getState().reachDock();
    } else {
      g.position.set(h.x, onPier(h.x, h.z) && shoreDist(homeIsle, h.x, h.z) > -2.5 ? 0.15 : 0.05, h.z);
      if (useVoyage.getState().phase === 'toDock' && Math.hypot(h.x - dock.pierEnd.x, h.z - dock.pierEnd.z) < 2.2) useVoyage.getState().reachDock();
    }
    // Turn smoothly, swing arms and legs while walking, bob a little when standing.
    g.rotation.y += wrap(facing.current - g.rotation.y) * Math.min(1, dt * 10);
    const swing = moving ? Math.sin(t * 11) * 0.7 : 0;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.8;
    if (armR.current) armR.current.rotation.x = swing * 0.8;
    g.position.y += moving ? Math.abs(Math.sin(t * 11)) * 0.12 : Math.sin(t * 2) * 0.02;
  });

  return (
    <group ref={root} scale={1.25}>
      <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.45, 18]} /><meshBasicMaterial color="#000" transparent opacity={0.22} depthWrite={false} /></mesh>
      {/* Legs pivot at the hip */}
      <group position={[-0.14, 0.62, 0]}><mesh ref={legL} material={dark} castShadow position={[0, 0, 0]}><boxGeometry args={[0.2, 0.62, 0.22]} /></mesh></group>
      <group position={[0.14, 0.62, 0]}><mesh ref={legR} material={dark} castShadow><boxGeometry args={[0.2, 0.62, 0.22]} /></mesh></group>
      <mesh material={shirt} castShadow position={[0, 1.08, 0]}><capsuleGeometry args={[0.3, 0.42, 4, 12]} /></mesh>
      <mesh material={dark} position={[0, 0.9, 0]}><cylinderGeometry args={[0.33, 0.33, 0.1, 16]} /></mesh>
      <mesh ref={armL} material={shirt} castShadow position={[-0.4, 1.12, 0]}><capsuleGeometry args={[0.09, 0.42, 4, 8]} /></mesh>
      <mesh ref={armR} material={shirt} castShadow position={[0.4, 1.12, 0]}><capsuleGeometry args={[0.09, 0.42, 4, 8]} /></mesh>
      <mesh material={bag} castShadow position={[0, 1.12, -0.32]}><boxGeometry args={[0.44, 0.5, 0.22]} /></mesh>
      <mesh material={skin} castShadow position={[0, 1.72, 0]}><sphereGeometry args={[0.3, 20, 14]} /></mesh>
      <mesh material={dark} position={[-0.1, 1.76, 0.27]}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
      <mesh material={dark} position={[0.1, 1.76, 0.27]}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
      <HatModel id={hatItem.id} mat={hat} />
      {wearing.pet !== 'pet-none' && <Pet color={shopItem(wearing.pet)!.color} />}
      <Label position={[0, 2.75, 0]} zMax={35}>
        <span className="font-game outlined whitespace-nowrap rounded-lg border-2 border-[#140b05] px-2 py-0.5 text-xs text-[#fffdf6] shadow-[2px_3px_0_rgba(0,0,0,0.45)]"
          style={{ background: color }}>{name}</span>
      </Label>
    </group>
  );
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
      // Bump off beaches and rocks instead of sailing through them.
      for (const isle of solids) {
        const sd = shoreDist(isle, b.x, b.z) - 1.2;
        if (sd < 0) {
          const dx = b.x - isle.x, dz = b.z - isle.z, d = Math.hypot(dx, dz) || 1;
          b.x -= (dx / d) * sd; b.z -= (dz / d) * sd; b.speed *= 0.6;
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
    else if (phase === 'toDock') { live.hero.tx = dock.pierEnd.x; live.hero.tz = dock.pierEnd.z; }
  };
  return (
    <group ref={ref} onClick={click}
      onPointerOver={() => { if (phase === 'idle' || phase === 'toDock') document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}>
      <mesh geometry={geo} material={painted} scale={1.7} castShadow />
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

interface Ship { x: number; z: number; heading: number; mode: 'anchor' | 'hunt' | 'chase' | 'home'; timer: number; tx: number; tz: number; cool: number; home: { x: number; z: number } }

function Pirates({ painted, solids }: { painted: THREE.Material; solids: Isle[] }) {
  const geo = useMemo(() => boat('#26221f'), []);
  const rock = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5b5650', roughness: 1, flatShading: true }), []);
  const sandMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cdb48a', roughness: 1 }), []);
  const flagMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d1a18', side: THREE.DoubleSide }), []);
  const ships = useRef<Ship[]>(COVES.map((c, i) => {
    const out = new THREE.Vector3(c.x, 0, c.z).normalize();
    const hx = c.x + out.x * 16, hz = c.z + out.z * 16;
    return { x: hx, z: hz, heading: i, mode: 'anchor', timer: 6 + i * 5, tx: hx, tz: hz, cool: 0, home: { x: hx, z: hz } };
  }));
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30); // never jump far in one step (slow frames, background tabs)
    const t = clock.elapsedTime, phase = useVoyage.getState().phase, b = live.boat;
    let anyChase = false;
    ships.current.forEach((s, i) => {
      s.cool = Math.max(0, s.cool - dt);
      const toBoat = Math.hypot(b.x - s.x, b.z - s.z);
      if (phase === 'sailing' && s.cool === 0 && s.mode !== 'chase' && toBoat < SPOT) s.mode = 'chase';
      if (s.mode === 'chase' && (phase !== 'sailing' || toBoat > LOSE)) { s.mode = 'home'; s.cool = 6; }
      let speed = PIRATE_PATROL;
      if (s.mode === 'anchor') {
        speed = 0; s.timer -= dt;
        if (s.timer <= 0) {
          // Off hunting: a trip somewhere within reach of the cove.
          const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
          s.tx = s.home.x + Math.cos(a) * d; s.tz = s.home.z + Math.sin(a) * d;
          const r = Math.hypot(s.tx, s.tz); if (r > MAP_BOUND - 5) { s.tx *= (MAP_BOUND - 5) / r; s.tz *= (MAP_BOUND - 5) / r; }
          s.mode = 'hunt';
        }
      } else if (s.mode === 'chase') {
        anyChase = true; speed = PIRATE_CHASE; s.tx = b.x; s.tz = b.z;
        if (toBoat < CATCH) { useVoyage.getState().caught(); s.mode = 'home'; s.cool = 25; }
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
      else if (s.mode === 'home' && d <= 2) { s.mode = 'anchor'; s.timer = 10 + Math.random() * 14; }
      const key = `pirate${i}`;
      if (traffic[key]?.bumped && s.mode !== 'chase') { s.heading = wrap(s.heading + Math.PI); s.mode = 'home'; }
      traffic[key] = { x: s.x, z: s.z, r: 3.2, bumped: false };
      const g = refs.current[i];
      if (g) {
        g.position.set(s.x, -1.05 + Math.sin(t * 1.2 + i) * 0.15, s.z);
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
          {[0, 1, 2, 3, 4, 5].map(k => {
            const a = k * 1.1 + i, d = c.r * (0.35 + (k % 3) * 0.2), s = 1.6 + (k % 3) * 0.9;
            return <mesh key={k} geometry={rock} material={rockMat} castShadow position={[c.x + Math.cos(a) * d, s * 0.45, c.z + Math.sin(a) * d]} scale={[s, s * 1.3, s]} rotation={[k, k * 2, 0]} />;
          })}
          <mesh position={[c.x + 1, 3.6, c.z - 1]} castShadow><cylinderGeometry args={[0.1, 0.12, 7.2, 6]} /><meshStandardMaterial color="#4a3020" /></mesh>
          <mesh material={flagMat} position={[c.x + 2.1, 6.4, c.z - 1]}><planeGeometry args={[2.2, 1.4]} /></mesh>
          <mesh position={[c.x + 2.1, 6.4, c.z - 0.98]}><circleGeometry args={[0.35, 14]} /><meshBasicMaterial color="#f4efe4" /></mesh>
          <Label position={[c.x, 9.5, c.z]} zMax={30}>
            <span className="font-game flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#140b05] bg-[#2a201a] px-2.5 py-1 text-sm text-[#f4efe4] shadow-[3px_4px_0_rgba(0,0,0,0.5)]">
              <Skull size={18} />{c.name}
            </span>
          </Label>
        </group>
      ))}
      {ships.current.map((_, i) => (
        <group key={i} ref={el => { refs.current[i] = el; }}>
          <mesh geometry={geo} material={painted} scale={2.4} castShadow />
          <mesh position={[0.2, 6.9, 0]}><boxGeometry args={[0.9, 0.55, 0.04]} /><meshStandardMaterial color="#1d1a18" /></mesh>
        </group>
      ))}
    </>
  );
}
