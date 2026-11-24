'use client';
/**
 * Bitborne Village: the whole curriculum as one 3D island.
 *
 *   town      = a language          (a ring of towns around the island)
 *   district  = a level in that town (Beginner, Intermediate, …)
 *   house     = a day                (lights and chimney smoke when cleared, a glowing marker on
 *                                     today's house, boarded up when locked)
 *   tower     = the boss day
 *   workshop  = the Compiler, in the square at the centre
 *
 * Everything is procedural low-poly geometry with cel shading: no model or texture files.
 * Trees and rocks are instanced so the whole island is a handful of draw calls. Labels and
 * signs are DOM elements (drei <Html>) so text is crisp and styled like the rest of the app.
 * Sky and water are the only blue things in Bitborne.
 */
import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import BugMonster from '@/components/BugMonster';

// ─────────────────────── Data in ───────────────────────

export type HouseState = 'done' | 'current' | 'locked';
export interface VillageHouse { id: string; dayIndex: number; title: string; state: HouseState; isBoss: boolean }
export interface VillageDistrict { roadmapId: string; levelName: string; houses: VillageHouse[]; enrolled: boolean; active: boolean }
export interface VillageTown { id: string; name: string; glyph: string; color: string; districts: VillageDistrict[]; active: boolean }

export type VillageFocus =
  | { kind: 'world' }
  | { kind: 'town'; townId: string }
  | { kind: 'district'; roadmapId: string };

export interface VillageProps {
  towns: VillageTown[];
  focus: VillageFocus;
  selected: { roadmapId: string; houseId: string } | null;
  onHouse: (town: VillageTown, district: VillageDistrict, house: VillageHouse) => void;
  onTown: (town: VillageTown) => void;
  onWorkshop: () => void;
  className?: string;
}

// ─────────────────────── Layout ───────────────────────

const ISLAND_R = 74;
const TOWN_R = 48;
const DISTRICT_R = 11;
const HOUSE_R0 = 2.6;      // first house's distance from its district centre
const HOUSE_STEP = 0.8;    // each next house a little further out (the path spirals)

interface PlacedHouse { house: VillageHouse; pos: THREE.Vector3 }
interface PlacedDistrict { district: VillageDistrict; center: THREE.Vector3; houses: PlacedHouse[] }
interface PlacedTown { town: VillageTown; center: THREE.Vector3; angle: number; districts: PlacedDistrict[] }

function layoutTowns(towns: VillageTown[]): PlacedTown[] {
  return towns.map((town, i) => {
    // First town sits at the front of the island (towards the default camera).
    const angle = Math.PI / 2 + (i * Math.PI * 2) / towns.length;
    const center = new THREE.Vector3(Math.cos(angle) * TOWN_R, 0, Math.sin(angle) * TOWN_R);
    const n = town.districts.length;
    const districts = town.districts.map((district, k) => {
      const da = angle + Math.PI + (n === 1 ? 0 : (k - (n - 1) / 2) * (Math.PI * 0.62));
      const dc = n === 1 ? center.clone() : center.clone().add(new THREE.Vector3(Math.cos(da) * DISTRICT_R, 0, Math.sin(da) * DISTRICT_R));
      // Houses wind outwards in a spiral around the district's centre, so the path curls.
      const houses = district.houses.map((house, j) => {
        const a = angle + j * 0.95;
        const r = HOUSE_R0 + j * HOUSE_STEP;
        return { house, pos: dc.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)) };
      });
      return { district, center: dc, houses };
    });
    return { town, center, angle, districts };
  });
}

/** Deterministic random numbers, so the island looks the same on every visit and device. */
function rng(seed: number) {
  let h = seed >>> 0;
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

// ─────────────────────── Materials ───────────────────────

function useToonRamp() {
  return useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);
}

type Ramp = THREE.Texture;
const Toon = ({ color, ramp, emissive, emissiveIntensity = 0 }: { color: string; ramp: Ramp; emissive?: string; emissiveIntensity?: number }) => (
  <meshToonMaterial color={color} gradientMap={ramp} emissive={emissive ?? '#000000'} emissiveIntensity={emissiveIntensity} />
);

// ─────────────────────── Sky (nature: blue allowed) ───────────────────────

type TimeOfDay = 'day' | 'golden' | 'night';
const SKY: Record<TimeOfDay, { top: string; horizon: string; sun: number; hemi: number; fog: string }> = {
  day: { top: '#5fb0e8', horizon: '#ffe2bd', sun: 2.6, hemi: 1.1, fog: '#f3dcc0' },
  golden: { top: '#e8907a', horizon: '#ffd08a', sun: 2.1, hemi: 0.95, fog: '#f6c99a' },
  night: { top: '#0b1230', horizon: '#3b2c4a', sun: 0.55, hemi: 0.45, fog: '#2a2338' },
};

function Sky({ tod }: { tod: TimeOfDay }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vPos; void main(){ float t = smoothstep(-0.05, 0.55, vPos.y); gl_FragColor = vec4(mix(horizon, top, t), 1.0); }',
  }), []);
  useEffect(() => { mat.uniforms.top.value.set(SKY[tod].top); mat.uniforms.horizon.value.set(SKY[tod].horizon); }, [mat, tod]);
  return <mesh material={mat}><sphereGeometry args={[700, 32, 16]} /></mesh>;
}

function Stars() {
  const geo = useMemo(() => {
    const r = rng(99), pts: number[] = [];
    for (let i = 0; i < 500; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(0.15 + r() * 0.85);
      pts.push(Math.sin(ph) * Math.cos(th) * 660, Math.cos(ph) * 660, Math.sin(ph) * Math.sin(th) * 660);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#fff3dc" size={1.6} sizeAttenuation={false} /></points>;
}

// ─────────────────────── Island, water, roads ───────────────────────

function Island({ ramp, towns }: { ramp: Ramp; towns: PlacedTown[] }) {
  const mats = useMemo(() => [
    new THREE.MeshToonMaterial({ color: '#d9b27a', gradientMap: ramp }),   // cliff sides
    new THREE.MeshToonMaterial({ color: '#7cc04a', gradientMap: ramp }),   // grass top
    new THREE.MeshToonMaterial({ color: '#8a6a45', gradientMap: ramp }),
  ], [ramp]);
  // A few gentle hills away from the towns.
  const hills = useMemo(() => {
    const r = rng(7), out: [number, number, number][] = [];
    while (out.length < 26) {
      const a = r() * Math.PI * 2, d = 6 + r() * (ISLAND_R - 10);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (towns.some(t => t.center.distanceTo(new THREE.Vector3(x, 0, z)) < 24) || Math.hypot(x, z) < 14) continue;
      out.push([x, z, 2 + r() * 3.5]);
    }
    return out;
  }, [towns]);
  return (
    <group>
      <mesh position={[0, -1.6, 0]} material={mats} receiveShadow>
        <cylinderGeometry args={[ISLAND_R, ISLAND_R + 3, 3.2, 40]} />
      </mesh>
      {hills.map(([x, z, s], i) => (
        <mesh key={i} position={[x, -0.2, z]} scale={[s, s * 0.35, s]} receiveShadow castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <Toon color={i % 3 ? '#74b843' : '#86c95a'} ramp={ramp} />
        </mesh>
      ))}
    </group>
  );
}

function Water({ ramp }: { ramp: Ramp }) {
  const foam = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (foam.current) foam.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 0.8) * 0.006); });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.1, 0]} receiveShadow>
        <circleGeometry args={[520, 64]} />
        <Toon color="#3da5c7" ramp={ramp} />
      </mesh>
      <mesh ref={foam} rotation-x={-Math.PI / 2} position={[0, -1.05, 0]}>
        <ringGeometry args={[ISLAND_R + 2.6, ISLAND_R + 4.2, 64]} />
        <meshBasicMaterial color="#e9fbff" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/** A flat dirt path along a curve (a squashed tube). */
function Path({ points, width = 0.35, color = '#e3c08a' }: { points: THREE.Vector3[]; width?: number; color?: string }) {
  const geo = useMemo(() => {
    if (points.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.x, 0.02, p.z)), false, 'centripetal');
    return new THREE.TubeGeometry(curve, points.length * 16, width, 6, false);
  }, [points, width]);
  if (!geo) return null;
  return <mesh geometry={geo} scale={[1, 0.12, 1]} receiveShadow><meshLambertMaterial color={color} /></mesh>;
}

// ─────────────────────── Trees, rocks, clouds ───────────────────────

function Forest({ towns, ramp }: { towns: PlacedTown[]; ramp: Ramp }) {
  const { pines, rounds, rocks } = useMemo(() => {
    const r = rng(2024);
    const pines: THREE.Matrix4[] = [], rounds: THREE.Matrix4[] = [], rocks: THREE.Matrix4[] = [];
    const clear = (x: number, z: number) => Math.hypot(x, z) > 13 && towns.every(t => t.center.distanceTo(new THREE.Vector3(x, 0, z)) > 22);
    let tries = 0;
    while (pines.length + rounds.length < 420 && tries++ < 9000) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (ISLAND_R - 2.5);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!clear(x, z)) continue;
      const s = 0.7 + r() * 0.7;
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.3), new THREE.Vector3(s, s, s));
      (r() < 0.55 ? pines : rounds).push(m);
    }
    while (rocks.length < 60) {
      const a = r() * Math.PI * 2, d = 8 + r() * (ISLAND_R - 10);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!clear(x, z)) continue;
      const s = 0.4 + r() * 0.9;
      rocks.push(new THREE.Matrix4().compose(new THREE.Vector3(x, s * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 6, r())), new THREE.Vector3(s, s * 0.7, s)));
    }
    return { pines, rounds, rocks };
  }, [towns]);

  const greens = ['#3f8a2e', '#4f9a33', '#5fae3a', '#2f7a2a', '#e08a2a'];
  return (
    <group>
      <Instanced matrices={[...pines, ...rounds]} colors={() => '#7a4d29'} ramp={ramp} geometry={<cylinderGeometry args={[0.14, 0.2, 1.2, 5]} />} offsetY={0.6} />
      <Instanced matrices={pines} colors={i => greens[i % 4]} ramp={ramp} geometry={<coneGeometry args={[0.9, 2.4, 6]} />} offsetY={2.1} />
      <Instanced matrices={rounds} colors={i => greens[(i * 7) % 5]} ramp={ramp} geometry={<icosahedronGeometry args={[1.05, 0]} />} offsetY={1.8} />
      <Instanced matrices={rocks} colors={i => (i % 2 ? '#9c8f80' : '#b3a593')} ramp={ramp} geometry={<dodecahedronGeometry args={[1, 0]} />} offsetY={0} />
    </group>
  );
}

function Instanced({ matrices, colors, ramp, geometry, offsetY }: { matrices: THREE.Matrix4[]; colors: (i: number) => string; ramp: Ramp; geometry: React.ReactElement; offsetY: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    // Each instance: its placement, then the part lifted to its height (trunk, crown…) in local space.
    const lift = new THREE.Matrix4().makeTranslation(0, offsetY, 0);
    const c = new THREE.Color();
    matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m.clone().multiply(lift));
      mesh.setColorAt(i, c.set(colors(i)));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors, offsetY]);
  if (!matrices.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]} castShadow receiveShadow>
      {geometry}
      <meshToonMaterial gradientMap={ramp} />
    </instancedMesh>
  );
}

function Clouds() {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 10 }, () => ({ a: r() * Math.PI * 2, d: 60 + r() * 70, y: 42 + r() * 14, s: 2.5 + r() * 2.5 }));
  }, []);
  useFrame((_, dt) => { if (group.current) group.current.rotation.y += dt * 0.012; });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[Math.cos(c.a) * c.d, c.y, Math.sin(c.a) * c.d]} scale={c.s}>
          {[[0, 0, 0, 1.2], [1.1, -0.2, 0.2, 0.9], [-1.1, -0.25, -0.1, 0.85], [0.3, 0.45, 0, 0.8]].map(([x, y, z, s], k) => (
            <mesh key={k} position={[x, y, z]} scale={[s * 1.2, s * 0.75, s]}>
              <icosahedronGeometry args={[1, 1]} />
              <meshLambertMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ─────────────────────── Buildings ───────────────────────

/** Chimney smoke: three puffs that rise, grow and fade, on a loop. */
function Smoke({ at }: { at: [number, number, number] }) {
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.35 + i / 3) % 1;
      m.position.set(at[0] + Math.sin(t * 6 + i) * 0.12, at[1] + t * 1.6, at[2]);
      m.scale.setScalar(0.12 + t * 0.28);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - t);
    });
  });
  return <>{[0, 1, 2].map(i => (
    <mesh key={i} ref={el => { puffs.current[i] = el; }}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#f4efe6" transparent depthWrite={false} />
    </mesh>
  ))}</>;
}

/** A bobbing arrow plus a pulsing ring: "today's house is here". */
function Marker({ color, height }: { color: string; height: number }) {
  const arrow = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (arrow.current) { arrow.current.position.y = height + Math.sin(t * 3) * 0.18; arrow.current.rotation.y = t * 1.5; }
    if (ring.current) { const k = (t * 0.7) % 1; ring.current.scale.setScalar(1 + k * 1.2); (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - k); }
  });
  return (
    <>
      <mesh ref={arrow} rotation-x={Math.PI}>
        <coneGeometry args={[0.3, 0.6, 4]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <ringGeometry args={[1.05, 1.25, 32]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

interface HouseProps {
  placed: PlacedHouse; roof: string; ramp: Ramp; night: boolean; showLabel: boolean; selected: boolean; accent: string;
  onClick: () => void;
}

const House = memo(function House({ placed, roof, ramp, night, showLabel, selected, accent, onClick }: HouseProps) {
  const { house, pos } = placed;
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => {
    const target = hover || selected ? 1.12 : 1;
    if (g.current) g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 10, dt));
  });
  const locked = house.state === 'locked', done = house.state === 'done', current = house.state === 'current';
  const wall = locked ? '#8f8274' : '#f3e2bd';
  const roofC = locked ? '#5e5147' : roof;
  const lit = done || current;
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  const out = () => { setHover(false); document.body.style.cursor = ''; };
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick(); };

  return (
    <group position={pos}>
      <group ref={g} onPointerOver={over} onPointerOut={out} onClick={click}>
        {house.isBoss ? (
          <>
            {/* Boss tower */}
            <mesh position={[0, 1.4, 0]} castShadow receiveShadow><cylinderGeometry args={[0.85, 1, 2.8, 8]} /><Toon color={locked ? '#7d7064' : '#c9b79a'} ramp={ramp} /></mesh>
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.85, 2.95, Math.sin(i * Math.PI / 4) * 0.85]} castShadow><boxGeometry args={[0.3, 0.32, 0.3]} /><Toon color={locked ? '#6e6258' : '#b5a283'} ramp={ramp} /></mesh>
            ))}
            <mesh position={[0, 3.6, 0]} castShadow><coneGeometry args={[0.95, 1.4, 8]} /><Toon color={done ? '#7cc04a' : '#d9442e'} ramp={ramp} /></mesh>
            <mesh position={[0, 4.75, 0]}><cylinderGeometry args={[0.03, 0.03, 1, 4]} /><meshBasicMaterial color="#3b2614" /></mesh>
            <mesh position={[0.28, 5.05, 0]}><boxGeometry args={[0.5, 0.3, 0.02]} /><meshBasicMaterial color={done ? '#b8f03a' : '#ff4d2e'} /></mesh>
            <mesh position={[0, 0.5, 0.98]}><boxGeometry args={[0.45, 0.8, 0.06]} /><Toon color="#3b2614" ramp={ramp} /></mesh>
            <mesh position={[0, 1.9, 0.96]}><boxGeometry args={[0.25, 0.35, 0.05]} /><meshToonMaterial gradientMap={ramp} color={lit ? '#ffd77a' : '#2a2018'} emissive={lit ? '#ffb347' : '#000'} emissiveIntensity={lit ? (night ? 1.4 : 0.4) : 0} /></mesh>
          </>
        ) : (
          <>
            {/* Cottage */}
            <mesh position={[0, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 1.1, 1.15]} /><Toon color={wall} ramp={ramp} /></mesh>
            <mesh position={[0, 1.55, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[1.12, 0.95, 4]} /><Toon color={roofC} ramp={ramp} /></mesh>
            <mesh position={[0.38, 1.7, -0.15]} castShadow><boxGeometry args={[0.2, 0.55, 0.2]} /><Toon color={locked ? '#6e6258' : '#9a5b3a'} ramp={ramp} /></mesh>
            <mesh position={[0, 0.33, 0.59]}><boxGeometry args={[0.34, 0.62, 0.05]} /><Toon color="#5a3820" ramp={ramp} /></mesh>
            {[-0.42, 0.42].map(x => (
              <mesh key={x} position={[x, 0.72, 0.59]}>
                <boxGeometry args={[0.24, 0.24, 0.04]} />
                <meshToonMaterial gradientMap={ramp} color={lit ? '#ffe39a' : '#3a3028'} emissive={lit ? '#ffb347' : '#000'} emissiveIntensity={lit ? (night ? 1.5 : 0.35) : 0} />
              </mesh>
            ))}
            {locked && [-0.6, 0.6].map(r => (
              <mesh key={r} position={[0, 0.4, 0.63]} rotation-z={r}><boxGeometry args={[0.6, 0.09, 0.04]} /><Toon color="#7a5a3a" ramp={ramp} /></mesh>
            ))}
            {done && <Smoke at={[0.38, 2.05, -0.15]} />}
          </>
        )}
      </group>

      {current && <Marker color={accent} height={house.isBoss ? 6.2 : 3.1} />}
      {house.isBoss && !done && (
        <Html position={[0, 6.6, 0]} center distanceFactor={14} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
          <div className={locked ? 'opacity-60 grayscale' : ''}><BugMonster size={46} /></div>
        </Html>
      )}
      {/* Mounted only for the district in view (which changes rarely); hover just shows/hides the title,
          because mounting and unmounting <Html> on every hover upsets React. */}
      {showLabel && (
        <Html position={[0, -0.05, 1.25]} center distanceFactor={12} zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
          <div className="flex flex-col items-center gap-1 whitespace-nowrap">
            <span className="grid h-7 min-w-7 place-items-center rounded-full border-2 border-[#3b2614] px-1.5 text-sm text-[#3b2614] shadow-[2px_3px_0_rgba(0,0,0,0.5)]"
              style={{ fontFamily: 'var(--font-game)', background: done ? '#b8f03a' : current ? '#ffd23f' : '#e5c992' }}>{done ? '✓' : house.dayIndex}</span>
            <span className={`parchment rounded-lg px-2 py-0.5 text-xs transition-opacity ${hover || selected ? 'opacity-100' : 'opacity-0'}`} style={{ fontFamily: 'var(--font-game)' }}>{house.title}</span>
          </div>
        </Html>
      )}
    </group>
  );
});

/** The Workshop in the central square: the Compiler. */
function Workshop({ ramp, onClick }: { ramp: Ramp; onClick: () => void }) {
  const gear = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => { if (gear.current) gear.current.rotation.z += dt * (hover ? 2.5 : 0.6); });
  return (
    <group onClick={e => { e.stopPropagation(); onClick(); }} onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
      <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[7.5, 24]} /><meshLambertMaterial color="#cdb796" /></mesh>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 2.4, 3.2]} /><Toon color="#e9d3a8" ramp={ramp} /></mesh>
      <mesh position={[0, 3.15, 0]} rotation-y={Math.PI / 4} scale={[1.45, 1, 1.05]} castShadow><coneGeometry args={[2.6, 1.6, 4]} /><Toon color="#c0582f" ramp={ramp} /></mesh>
      <mesh position={[1.3, 3.4, -0.6]} castShadow><boxGeometry args={[0.45, 1.3, 0.45]} /><Toon color="#7a4d29" ramp={ramp} /></mesh>
      <Smoke at={[1.3, 4.15, -0.6]} />
      <mesh ref={gear} position={[0, 1.6, 1.64]}><torusGeometry args={[0.55, 0.16, 6, 10]} /><Toon color="#f5b32f" ramp={ramp} /></mesh>
      <mesh position={[0, 0.55, 1.62]}><boxGeometry args={[0.8, 1.1, 0.06]} /><Toon color="#5a3820" ramp={ramp} /></mesh>
      <Html position={[0, 5.2, 0]} center zIndexRange={[30, 0]}>
        <button onClick={onClick} className="sway parchment whitespace-nowrap px-3 py-1.5 text-base" style={{ fontFamily: 'var(--font-game)' }}>⚒ Workshop · Compiler</button>
      </Html>
    </group>
  );
}

// ─────────────────────── Towns ───────────────────────

function Town({ placed, ramp, night, focus, selected, accent, onHouse, onTown }: {
  placed: PlacedTown; ramp: Ramp; night: boolean; focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown'];
}) {
  const { town, center } = placed;
  const zoomedIn = (focus.kind === 'town' && focus.townId === town.id) || (focus.kind === 'district' && town.districts.some(d => d.roadmapId === focus.roadmapId));
  return (
    <group>
      {/* Town square and its banner pole */}
      <mesh position={[center.x, 0.03, center.z]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[3, 16]} /><meshLambertMaterial color="#d6c09d" /></mesh>
      <mesh position={[center.x, 1.6, center.z]} castShadow><cylinderGeometry args={[0.08, 0.1, 3.2, 6]} /><Toon color="#5a3820" ramp={ramp} /></mesh>
      <mesh position={[center.x + 0.55, 2.85, center.z]}><boxGeometry args={[1.0, 0.62, 0.04]} /><meshBasicMaterial color={town.color} /></mesh>
      <Html position={[center.x, 4.4, center.z]} center distanceFactor={zoomedIn ? 16 : undefined} zIndexRange={[40, 0]}>
        <button onClick={() => onTown(town)} className={`sway flex items-center gap-2 whitespace-nowrap rounded-xl border-2 px-3 py-1.5 shadow-[3px_4px_0_rgba(0,0,0,0.55)] ${town.active ? 'border-[#140b05]' : 'border-[#3b2614]'}`}
          style={{ fontFamily: 'var(--font-game)', background: town.active ? town.color : 'linear-gradient(#f6e8c8,#e2c48f)', color: '#2a1a0c' }}>
          <span className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#2a1a0c] text-[11px]" style={{ background: town.active ? '#fff3dc' : town.color }}>{town.glyph}</span>
          <span className="text-base">{town.name}</span>
        </button>
      </Html>

      {placed.districts.map(pd => (
        <group key={pd.district.roadmapId}>
          <Path points={[center, pd.center, ...pd.houses.map(h => h.pos)]} />
          {placed.districts.length > 1 && zoomedIn && (
            <Html position={[pd.center.x, 0.4, pd.center.z]} center distanceFactor={13} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
              <span className="ribbon whitespace-nowrap text-sm">{pd.district.levelName}</span>
            </Html>
          )}
          {pd.houses.map(ph => (
            <House key={ph.house.id} placed={ph} ramp={ramp} night={night} accent={accent}
              roof={pd.district.enrolled ? town.color : '#b98a5e'}
              showLabel={zoomedIn && pd.district.enrolled}
              selected={selected?.roadmapId === pd.district.roadmapId && selected.houseId === ph.house.id}
              onClick={() => onHouse(town, pd.district, ph.house)} />
          ))}
        </group>
      ))}
    </group>
  );
}

// ─────────────────────── Camera ───────────────────────

/** Glides the camera to whatever is in focus, then hands control back to the player. */
function CameraRig({ goal }: { goal: { target: THREE.Vector3; offset: THREE.Vector3; key: string } }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: OrbitControlsImpl | null };
  const flying = useRef(true);
  useEffect(() => { flying.current = true; }, [goal.key]);
  useFrame(({ size }, dt) => {
    if (!flying.current || !controls) return;
    // Portrait phones see less to the sides: pull the camera back so the district still fits.
    const back = size.width < size.height ? 1.75 : 1;
    const to = goal.target.clone().add(goal.offset.clone().multiplyScalar(back));
    camera.position.lerp(to, 1 - Math.exp(-dt * 2.6));
    controls.target.lerp(goal.target, 1 - Math.exp(-dt * 3.2));
    controls.update();
    if (camera.position.distanceTo(to) < 0.15 && controls.target.distanceTo(goal.target) < 0.05) flying.current = false;
  });
  // Any drag or scroll by the player ends the glide immediately.
  useEffect(() => {
    if (!controls) return;
    const stop = () => { flying.current = false; };
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);
  return null;
}

// ─────────────────────── Scene ───────────────────────

function timeOfDay(h: number): TimeOfDay {
  return h >= 20 || h < 6 ? 'night' : (h >= 17 || h < 8) ? 'golden' : 'day';
}

export default function VillageScene({ towns, focus, selected, onHouse, onTown, onWorkshop, className = '' }: VillageProps) {
  const placed = useMemo(() => layoutTowns(towns), [towns]);
  const [tod, setTod] = useState<TimeOfDay>('day');
  useEffect(() => { setTod(timeOfDay(new Date().getHours())); }, []);
  const night = tod === 'night';
  const accent = typeof window !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b8f03a' : '#b8f03a';

  const goal = useMemo(() => {
    if (focus.kind === 'town') {
      const t = placed.find(p => p.town.id === focus.townId);
      if (t) {
        const out = new THREE.Vector3(t.center.x, 0, t.center.z).normalize();
        return { target: t.center.clone(), offset: out.multiplyScalar(26).add(new THREE.Vector3(0, 30, 0)), key: `t:${t.town.id}` };
      }
    }
    if (focus.kind === 'district') {
      for (const t of placed) {
        const d = t.districts.find(x => x.district.roadmapId === focus.roadmapId);
        if (d) {
          const out = new THREE.Vector3(d.center.x, 0, d.center.z).normalize();
          return { target: d.center.clone(), offset: out.multiplyScalar(17).add(new THREE.Vector3(0, 19, 0)), key: `d:${focus.roadmapId}` };
        }
      }
    }
    return { target: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, 88, 96), key: 'world' };
  }, [focus, placed]);

  return (
    <div className={className || 'relative h-full w-full'}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 120, 130], fov: 42, near: 0.5, far: 2000 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <Scene placed={placed} tod={tod} night={night} goal={goal} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} onWorkshop={onWorkshop} />
      </Canvas>
    </div>
  );
}

function Scene({ placed, tod, night, goal, focus, selected, accent, onHouse, onTown, onWorkshop }: {
  placed: PlacedTown[]; tod: TimeOfDay; night: boolean; goal: { target: THREE.Vector3; offset: THREE.Vector3; key: string };
  focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown']; onWorkshop: () => void;
}) {
  const ramp = useToonRamp();
  const sky = SKY[tod];
  // Trees and hills only care where towns are, not about progress: don't re-scatter them on every task.
  const shapeKey = placed.map(t => `${t.town.id}:${t.districts.map(d => d.houses.length).join(',')}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scenery = useMemo(() => placed, [shapeKey]);
  const roads = useMemo(() => scenery.map(t => {
    const mid = t.center.clone().multiplyScalar(0.5).add(new THREE.Vector3(Math.cos(t.angle + 1.2) * 4, 0, Math.sin(t.angle + 1.2) * 4));
    return [new THREE.Vector3(0, 0, 0).add(t.center.clone().normalize().multiplyScalar(7)), mid, t.center];
  }), [scenery]);

  return (
    <>
      <fog attach="fog" args={[sky.fog, 160, 520]} />
      <Sky tod={tod} />
      {night && <Stars />}
      <hemisphereLight args={['#fff4dc', '#5a7a3a', sky.hemi]} />
      <directionalLight position={[60, 100, 40]} intensity={sky.sun} color={night ? '#b9c4ff' : '#fff1d6'} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-camera-far={320} shadow-bias={-0.0005} />

      <Island ramp={ramp} towns={scenery} />
      <Water ramp={ramp} />
      {roads.map((pts, i) => <Path key={i} points={pts} width={0.6} color="#d8b47c" />)}
      <Forest towns={scenery} ramp={ramp} />
      <Clouds />
      <Workshop ramp={ramp} onClick={onWorkshop} />
      {placed.map(t => (
        <Town key={t.town.id} placed={t} ramp={ramp} night={night} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} />
      ))}

      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={9} maxDistance={230} minPolarAngle={0.25} maxPolarAngle={1.2}
        enablePan panSpeed={0.9} screenSpacePanning={false} />
      <CameraRig goal={goal} />
    </>
  );
}
