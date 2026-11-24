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
import { boat, bush, cloudTexture, cottage, fluffyTree, millSails, pineTree, rng, tower, well, windmill } from './kit';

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

// ─────────────────────── Materials ───────────────────────

/** Shared materials. Soft, slightly rough paint (not flat toon), lit by a warm sun and a sky fill. */
function useMaterials(night: boolean) {
  const m = useMemo(() => ({
    painted: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }),
    rock: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }),
    glassOn: new THREE.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffae3a', emissiveIntensity: 0.6, roughness: 0.4 }),
    glassOff: new THREE.MeshStandardMaterial({ color: '#3b3a3c', roughness: 0.25, metalness: 0.1 }),
    path: new THREE.MeshStandardMaterial({ color: '#e2c28c', roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ color: '#d6b37b', roughness: 1 }),
    plaza: new THREE.MeshStandardMaterial({ color: '#cbbba2', roughness: 0.95 }),
  }), []);
  useEffect(() => { m.glassOn.emissiveIntensity = night ? 2.2 : 0.6; }, [m, night]);
  return m;
}
type Mats = ReturnType<typeof useMaterials>;

// ─────────────────────── Sky (nature: blue allowed) ───────────────────────

type TimeOfDay = 'day' | 'golden' | 'night';
const SKY: Record<TimeOfDay, { top: string; mid: string; horizon: string; sun: number; hemi: number; fog: string; sunColor: string; glow: string; sunDir: [number, number, number] }> = {
  day: { top: '#3f9be0', mid: '#8fd0f5', horizon: '#fdf0d8', sun: 2.6, hemi: 1.15, fog: '#cfe9f6', sunColor: '#fff4dd', glow: '#fff6d8', sunDir: [0.5, 0.62, 0.35] },
  golden: { top: '#5a7fc7', mid: '#f3a37a', horizon: '#ffd38a', sun: 2.2, hemi: 0.95, fog: '#f7cfa0', sunColor: '#ffd49a', glow: '#ffc06a', sunDir: [0.75, 0.25, 0.45] },
  night: { top: '#070d24', mid: '#18214a', horizon: '#3b3358', sun: 0.6, hemi: 0.45, fog: '#262a47', sunColor: '#b9c8ff', glow: '#dfe6ff', sunDir: [-0.4, 0.55, -0.5] },
};

function Sky({ tod }: { tod: TimeOfDay }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, night: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 glow; uniform vec3 sunDir; uniform float night;
      varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.22, h));
        col = mix(col, top, smoothstep(0.2, 0.85, h));
        float d = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        col += glow * (pow(d, 900.0) * (night > 0.5 ? 1.2 : 2.5) + pow(d, 24.0) * 0.35 + pow(d, 4.0) * 0.12);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), []);
  useEffect(() => {
    const s = SKY[tod];
    mat.uniforms.top.value.set(s.top); mat.uniforms.mid.value.set(s.mid); mat.uniforms.horizon.value.set(s.horizon);
    mat.uniforms.glow.value.set(s.glow); mat.uniforms.sunDir.value.set(...s.sunDir); mat.uniforms.night.value = tod === 'night' ? 1 : 0;
  }, [mat, tod]);
  return <mesh material={mat} renderOrder={-1}><sphereGeometry args={[900, 48, 24]} /></mesh>;
}

function Stars() {
  const geo = useMemo(() => {
    const r = rng(99), pts: number[] = [];
    for (let i = 0; i < 900; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(0.1 + r() * 0.9);
      pts.push(Math.sin(ph) * Math.cos(th) * 860, Math.cos(ph) * 860, Math.sin(ph) * Math.sin(th) * 860);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#fff6e6" size={1.8} sizeAttenuation={false} fog={false} /></points>;
}

// ─────────────────────── Sea ───────────────────────

const SHORE_R = ISLAND_R + 4.6;   // where the sloping beach meets the water

/**
 * Stylised water: shallow turquoise at the beach fading to deep blue, foam that laps at the
 * shore in waves, drifting ripple highlights, sun sparkles and gentle swell.
 */
function Sea({ tod }: { tod: TimeOfDay }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      time: { value: 0 }, shore: { value: SHORE_R },
      shallow: { value: new THREE.Color('#62dfe0') }, middle: { value: new THREE.Color('#25a9d6') }, deep: { value: new THREE.Color('#1468ad') },
      foam: { value: new THREE.Color('#ffffff') }, light: { value: 1 },
    },
    vertexShader: `
      uniform float time;
      varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main(){
        vec3 p = position;
        vec4 w = modelMatrix * vec4(p, 1.0);
        float swell = sin(w.x * 0.06 + time * 0.9) * 0.22 + cos(w.z * 0.05 - time * 0.7) * 0.18;
        w.y += swell;
        vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float time; uniform float shore; uniform vec3 shallow; uniform vec3 middle; uniform vec3 deep; uniform vec3 foam; uniform float light;
      varying vec3 vWorld;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
      void main(){
        float r = length(vWorld.xz);
        float d = r - shore;
        float ang = atan(vWorld.z, vWorld.x);
        vec3 col = mix(shallow, middle, smoothstep(0.0, 14.0, d));
        col = mix(col, deep, smoothstep(14.0, 90.0, d));
        // Ripple streaks drifting with the wind.
        vec2 q = vWorld.xz * vec2(0.035, 0.07) + vec2(time * 0.04, time * 0.02);
        float n = noise(q) * 0.6 + noise(q * 2.3 - time * 0.07) * 0.4;
        col += smoothstep(0.7, 0.8, n) * 0.07 * light;
        col -= smoothstep(0.32, 0.18, n) * 0.035;
        // Foam: a frothy band at the beach plus waves rolling in towards it.
        float edge = 1.6 + noise(vec2(ang * 14.0, time * 0.4)) * 1.6;
        float shoreFoam = 1.0 - smoothstep(edge * 0.6, edge, d);
        float wave = sin(d * 1.15 + time * 1.7 + noise(vec2(ang * 9.0, 0.0)) * 3.0);
        float rolling = smoothstep(0.86, 0.98, wave) * (1.0 - smoothstep(2.0, 11.0, d)) * smoothstep(0.35, 0.6, noise(vec2(ang * 20.0, d * 0.3 + time * 0.2)));
        float f = clamp(shoreFoam + rolling, 0.0, 1.0);
        col = mix(col, foam, f * 0.9);
        // Sun sparkles.
        float sp = noise(vWorld.xz * 0.7 + time * 0.5) * noise(vWorld.xz * 1.1 - time * 0.45);
        col += smoothstep(0.72, 0.85, sp) * 0.35 * light * smoothstep(4.0, 20.0, d);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }), []);
  useEffect(() => {
    const night = tod === 'night';
    mat.uniforms.shallow.value.set(night ? '#2b6f86' : tod === 'golden' ? '#6fd6c9' : '#62dfe0');
    mat.uniforms.middle.value.set(night ? '#173f66' : '#25a9d6');
    mat.uniforms.deep.value.set(night ? '#0b2142' : '#1468ad');
    mat.uniforms.foam.value.set(night ? '#a9c2d8' : '#ffffff');
    mat.uniforms.light.value = night ? 0.35 : 1;
  }, [mat, tod]);
  useFrame(({ clock }) => { mat.uniforms.time.value = clock.elapsedTime; });
  return (
    <mesh material={mat} rotation-x={-Math.PI / 2} position={[0, -1.1, 0]}>
      <planeGeometry args={[1400, 1400, 220, 220]} />
    </mesh>
  );
}

/** Little sailing boats circling the island, bobbing and rolling on the swell. */
function Boats({ mats }: { mats: Mats }) {
  const boats = useMemo(() => {
    const r = rng(31);
    return ['#fff3dc', '#ff8a2a', '#ffd23f', '#ff5fa8', '#fff3dc'].map((sail, i) => ({
      geo: boat(sail), radius: SHORE_R + 10 + r() * 30, speed: (0.012 + r() * 0.01) * (i % 2 ? 1 : -1), phase: r() * Math.PI * 2, scale: 1.1 + r() * 0.5,
    }));
  }, []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    boats.forEach((b, i) => {
      const m = refs.current[i];
      if (!m) return;
      const a = b.phase + t * b.speed;
      m.position.set(Math.cos(a) * b.radius, -1.05 + Math.sin(t * 1.4 + i) * 0.12, Math.sin(a) * b.radius);
      m.rotation.set(Math.sin(t * 1.1 + i) * 0.05, -a + (b.speed > 0 ? -Math.PI / 2 : Math.PI / 2), Math.sin(t * 0.9 + i * 2) * 0.07);
    });
  });
  return <>{boats.map((b, i) => <mesh key={i} ref={el => { refs.current[i] = el; }} geometry={b.geo} material={mats.painted} scale={b.scale} castShadow />)}</>;
}

// ─────────────────────── Island ───────────────────────

/** Grass top with colour variation and gentle bumps, a sloping sand beach, and soft hills. */
function Island({ towns }: { towns: PlacedTown[] }) {
  const grass = useMemo(() => {
    const g = new THREE.RingGeometry(0.2, ISLAND_R + 0.6, 128, 36);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    const a = new THREE.Color('#7cc84a'), b = new THREE.Color('#5fae3a'), y = new THREE.Color('#a7d65a');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const n = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.5 + Math.sin(x * 0.031 + z * 0.027) * 0.5;
      const edge = Math.hypot(x, z) / (ISLAND_R + 0.6);
      c.copy(a).lerp(b, Math.max(0, n) * 0.8).lerp(y, Math.max(0, -n) * 0.5);
      if (edge > 0.985) c.lerp(new THREE.Color('#e8d29c'), 0.7);
      col.set([c.r, c.g, c.b], i * 3);
      pos.setY(i, edge < 0.97 ? n * 0.18 : 0);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const hills = useMemo(() => {
    const r = rng(7), out: [number, number, number][] = [];
    let tries = 0;
    while (out.length < 26 && tries++ < 2000) {
      const a = r() * Math.PI * 2, d = 6 + r() * (ISLAND_R - 12);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (towns.some(t => t.center.distanceTo(new THREE.Vector3(x, 0, z)) < 24) || Math.hypot(x, z) < 14) continue;
      out.push([x, z, 2.5 + r() * 4]);
    }
    return out;
  }, [towns]);
  return (
    <group>
      <mesh geometry={grass} receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
      {/* Beach: a sand slope from the grass down under the water. */}
      <mesh position={[0, -0.85, 0]} receiveShadow>
        <cylinderGeometry args={[ISLAND_R + 0.5, ISLAND_R + 7.5, 1.6, 128, 1, true]} />
        <meshStandardMaterial color="#efd59f" roughness={1} />
      </mesh>
      <mesh position={[0, -2.4, 0]}><cylinderGeometry args={[ISLAND_R + 7.5, ISLAND_R + 9, 1.6, 64]} /><meshStandardMaterial color="#d9bb83" /></mesh>
      {hills.map(([x, z, s], i) => (
        <mesh key={i} position={[x, -0.25, z]} scale={[s, s * 0.32, s]} receiveShadow castShadow>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color={i % 3 ? '#74bd45' : '#86c95a'} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

/** A flat path along a curve (a squashed tube), slightly raised so it reads as a trail. */
function Path({ points, width = 0.45, material }: { points: THREE.Vector3[]; width?: number; material: THREE.Material }) {
  const geo = useMemo(() => {
    if (points.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.x, 0.06, p.z)), false, 'centripetal');
    return new THREE.TubeGeometry(curve, points.length * 18, width, 8, false);
  }, [points, width]);
  if (!geo) return null;
  return <mesh geometry={geo} scale={[1, 0.15, 1]} receiveShadow material={material} />;
}

// ─────────────────────── Trees, bushes, rocks, flowers ───────────────────────

function Scatter({ geo, material, matrices, tint }: { geo: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[]; tint?: (i: number) => string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    matrices.forEach((m, i) => { mesh.setMatrixAt(i, m); if (tint) mesh.setColorAt(i, c.set(tint(i))); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, tint]);
  if (!matrices.length) return null;
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} castShadow receiveShadow />;
}

function Nature({ towns, mats }: { towns: PlacedTown[]; mats: Mats }) {
  const sets = useMemo(() => {
    const r = rng(2024);
    const out = { fluffy: [] as THREE.Matrix4[], autumn: [] as THREE.Matrix4[], pine: [] as THREE.Matrix4[], bush: [] as THREE.Matrix4[], rock: [] as THREE.Matrix4[], flower: [] as THREE.Matrix4[] };
    const nearTown = (x: number, z: number, d: number) => towns.some(t => t.center.distanceTo(new THREE.Vector3(x, 0, z)) < d);
    const place = (list: THREE.Matrix4[], x: number, z: number, s: number, y = 0) =>
      list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.3), new THREE.Vector3(s, s, s)));
    let tries = 0;
    while (out.fluffy.length + out.pine.length + out.autumn.length < 380 && tries++ < 12000) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (ISLAND_R - 3);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.hypot(x, z) < 13 || nearTown(x, z, 22)) continue;
      const k = r();
      place(k < 0.45 ? out.pine : k < 0.9 ? out.fluffy : out.autumn, x, z, 0.75 + r() * 0.6);
    }
    tries = 0;
    while (out.bush.length < 160 && tries++ < 8000) {
      const a = r() * Math.PI * 2, d = 8 + r() * (ISLAND_R - 10);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (nearTown(x, z, 15) && !nearTown(x, z, 13)) place(out.bush, x, z, 0.8 + r() * 0.5);
      else if (!nearTown(x, z, 20) && r() < 0.2) place(out.bush, x, z, 0.7 + r() * 0.6);
    }
    tries = 0;
    while (out.rock.length < 70 && tries++ < 4000) {
      const a = r() * Math.PI * 2, d = 8 + r() * (ISLAND_R - 6);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (nearTown(x, z, 20)) continue;
      out.rock.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 6, r())), new THREE.Vector3(0.5 + r(), 0.35 + r() * 0.5, 0.5 + r())));
    }
    while (out.flower.length < 500) {
      const a = r() * Math.PI * 2, d = 12 + r() * (ISLAND_R - 14);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      place(out.flower, x, z, 0.7 + r() * 0.6, 0.12);
    }
    return out;
  }, [towns]);
  const g = useMemo(() => ({ fluffy: fluffyTree(false), autumn: fluffyTree(true), pine: pineTree(), bush: bush(), rock: new THREE.DodecahedronGeometry(1, 0), flower: new THREE.IcosahedronGeometry(0.09, 0) }), []);
  const rockGeo = useMemo(() => {
    const c = new Float32Array(g.rock.attributes.position.count * 3).fill(1);
    g.rock.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g.rock;
  }, [g]);
  const flowerMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.7 }), []);
  const tints = ['#ffffff', '#f2fff0', '#e9f7df', '#fffbe8'];
  const flowerColors = ['#ff5fa8', '#ffd23f', '#ffffff', '#ff8a2a', '#ff4d2e'];
  return (
    <group>
      <Scatter geo={g.fluffy} material={mats.painted} matrices={sets.fluffy} tint={i => tints[i % 4]} />
      <Scatter geo={g.autumn} material={mats.painted} matrices={sets.autumn} />
      <Scatter geo={g.pine} material={mats.painted} matrices={sets.pine} tint={i => tints[(i + 1) % 4]} />
      <Scatter geo={g.bush} material={mats.painted} matrices={sets.bush} />
      <Scatter geo={rockGeo} material={mats.rock} matrices={sets.rock} tint={i => (i % 3 ? '#a49a8e' : '#bcb2a6')} />
      <Scatter geo={g.flower} material={flowerMat} matrices={sets.flower} tint={i => flowerColors[i % 5]} />
    </group>
  );
}

// ─────────────────────── Clouds ───────────────────────

/**
 * Fluffy clouds made of soft billboard puffs. Each cloud drifts with the wind across the
 * island (wrapping around), and its puffs slowly swell and settle so it never looks frozen.
 * A ring of big, faint clouds sits on the horizon for depth.
 */
function Clouds({ tod }: { tod: TimeOfDay }) {
  const tex = useMemo(() => cloudTexture(), []);
  const color = tod === 'night' ? '#8d97bd' : tod === 'golden' ? '#ffe4cc' : '#ffffff';
  // Clouds circle the island in a ring, framing it instead of covering it (like island games do).
  const clouds = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 18 }, (_, i) => ({
      a: (i / 18) * Math.PI * 2 + r() * 0.25, d: ISLAND_R + 34 + r() * 70, y: 26 + r() * 26, speed: 0.006 + r() * 0.006, scale: 0.55 + r() * 0.55,
      puffs: Array.from({ length: 6 + Math.floor(r() * 5) }, () => ({ x: (r() - 0.5) * 30, y: (r() - 0.3) * 6, z: (r() - 0.5) * 12, s: 14 + r() * 14, ph: r() * 6.3 })),
    }));
  }, []);
  const horizon = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2 + r() * 0.2, d = 520 + r() * 120;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 30 + r() * 50, s: 120 + r() * 110 };
    });
  }, []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    clouds.forEach((c, i) => {
      const g = groups.current[i];
      if (!g) return;
      c.a += c.speed * dt;
      g.position.set(Math.cos(c.a) * c.d, c.y + Math.sin(t * 0.2 + i) * 1.2, Math.sin(c.a) * c.d);
      g.children.forEach((s, k) => { const p = c.puffs[k]; s.scale.setScalar(p.s * c.scale * (1 + Math.sin(t * 0.35 + p.ph) * 0.06)); });
    });
  });
  return (
    <group>
      {clouds.map((c, i) => (
        <group key={i} ref={el => { groups.current[i] = el; }}>
          {c.puffs.map((p, k) => (
            <sprite key={k} position={[p.x * c.scale, p.y * c.scale, p.z * c.scale]} scale={p.s * c.scale}>
              <spriteMaterial map={tex} color={color} transparent depthWrite={false} opacity={0.95} fog />
            </sprite>
          ))}
        </group>
      ))}
      {horizon.map((h, i) => (
        <sprite key={`h${i}`} position={[h.x, h.y, h.z]} scale={[h.s * 1.6, h.s, 1]}>
          <spriteMaterial map={tex} color={color} transparent depthWrite={false} opacity={0.75} fog={false} />
        </sprite>
      ))}
    </group>
  );
}

// ─────────────────────── Life: smoke and markers ───────────────────────

/** Chimney smoke: soft puffs that rise, drift, grow and fade, on a loop. */
function Smoke({ at }: { at: [number, number, number] }) {
  const tex = useMemo(() => cloudTexture(), []);
  const puffs = useRef<(THREE.Sprite | null)[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.3 + i / 4) % 1;
      m.position.set(at[0] + Math.sin(t * 5 + i) * 0.15 + t * 0.4, at[1] + t * 2.2, at[2]);
      m.scale.setScalar(0.35 + t * 1.1);
      (m.material as THREE.SpriteMaterial).opacity = 0.7 * (1 - t) * Math.min(1, t * 6);
    });
  });
  return <>{[0, 1, 2, 3].map(i => (
    <sprite key={i} ref={el => { puffs.current[i] = el; }}>
      <spriteMaterial map={tex} color="#f1ece4" transparent depthWrite={false} />
    </sprite>
  ))}</>;
}

/** A bobbing gem plus a pulsing ring: "today's house is here". */
function Marker({ color, height }: { color: string; height: number }) {
  const gem = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (gem.current) { gem.current.position.y = height + Math.sin(t * 3) * 0.2; gem.current.rotation.y = t * 1.6; }
    if (ring.current) { const k = (t * 0.7) % 1; ring.current.scale.setScalar(1 + k * 1.3); (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - k); }
  });
  return (
    <>
      <mesh ref={gem} scale={[0.42, 0.62, 0.42]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.25} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.08, 0]}>
        <ringGeometry args={[1.25, 1.45, 40]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

// ─────────────────────── Buildings ───────────────────────

const variantOf = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 6;

interface HouseProps {
  placed: PlacedHouse; roof: string; mats: Mats; showLabel: boolean; selected: boolean; accent: string;
  onClick: () => void;
}

const House = memo(function House({ placed, roof, mats, showLabel, selected, accent, onClick }: HouseProps) {
  const { house, pos } = placed;
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => {
    const target = hover || selected ? 1.1 : 1;
    if (g.current) g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 10, dt));
  });
  const locked = house.state === 'locked', done = house.state === 'done', current = house.state === 'current';
  const lit = done || current;
  const variant = variantOf(house.id);
  const geo = useMemo(() => house.isBoss
    ? tower({ roof: done ? '#5fae3a' : locked ? '#6a5c50' : '#d9442e', locked })
    : cottage({ roof, locked, variant, w: 1.45 + (variant % 3) * 0.12, h: 0.95 + (variant % 2) * 0.12 }), [house.isBoss, done, locked, roof, variant]);
  // Face the path's centre a little, so houses don't all look the same way.
  const yaw = useMemo(() => ((variant - 2.5) * 0.18), [variant]);
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  const out = () => { setHover(false); document.body.style.cursor = ''; };
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick(); };

  return (
    <group position={pos}>
      <group ref={g} rotation-y={house.isBoss ? 0 : yaw} onPointerOver={over} onPointerOut={out} onClick={click}>
        <mesh geometry={geo.body} material={mats.painted} castShadow receiveShadow />
        <mesh geometry={geo.glass} material={lit ? mats.glassOn : mats.glassOff} />
        {done && !house.isBoss && <Smoke at={[(variant % 2 ? 1 : -1) * 0.45, 2.2, -0.18]} />}
      </group>

      {current && <Marker color={accent} height={house.isBoss ? 7.4 : 3.4} />}
      {house.isBoss && !done && (
        <Html position={[0, 7.9, 0]} center distanceFactor={14} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
          <div className={locked ? 'opacity-60 grayscale' : ''}><BugMonster size={46} /></div>
        </Html>
      )}
      {/* Mounted only for the district in view (which changes rarely); hover just shows/hides the title,
          because mounting and unmounting <Html> on every hover upsets React. */}
      {showLabel && (
        <Html position={[0, -0.05, 1.45]} center distanceFactor={12} zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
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

/** The Workshop in the central square: the Compiler. A big timber hall with a spinning gear sign, an anvil and supplies. */
function Workshop({ mats, onClick }: { mats: Mats; onClick: () => void }) {
  const gear = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const hall = useMemo(() => cottage({ roof: '#c0582f', locked: false, variant: 1, w: 4.4, d: 3.2, h: 2.2 }), []);
  const yard = useMemo(() => [cottage({ roof: '#d9a13a', locked: false, variant: 4, w: 1.4, d: 1.2, h: 0.9 })], []);
  useFrame((_, dt) => { if (gear.current) gear.current.rotation.z += dt * (hover ? 2.5 : 0.6); });
  const enter = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  return (
    <group onClick={e => { e.stopPropagation(); onClick(); }} onPointerOver={enter} onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
      <mesh position={[0, 0.05, 0]} rotation-x={-Math.PI / 2} receiveShadow material={mats.plaza}><circleGeometry args={[9, 40]} /></mesh>
      <mesh position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[8.6, 9.2, 40]} /><meshStandardMaterial color="#a69c90" /></mesh>
      <group scale={1.25}>
        <mesh geometry={hall.body} material={mats.painted} castShadow receiveShadow />
        <mesh geometry={hall.glass} material={mats.glassOn} />
      </group>
      <Smoke at={[2.3, 5.1, -0.3]} />
      <mesh ref={gear} position={[0, 2.35, 2.12]} castShadow>
        <torusGeometry args={[0.55, 0.18, 8, 12]} />
        <meshStandardMaterial color="#f5b32f" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Anvil on a stump, beside the door */}
      <mesh position={[2.6, 0.35, 2.6]} castShadow><cylinderGeometry args={[0.4, 0.45, 0.7, 10]} /><meshStandardMaterial color="#7a4d29" /></mesh>
      <mesh position={[2.6, 0.85, 2.6]} castShadow><boxGeometry args={[0.8, 0.3, 0.35]} /><meshStandardMaterial color="#5c5f66" metalness={0.6} roughness={0.4} /></mesh>
      <group position={[-4.2, 0, 1.8]} rotation-y={0.6}>
        <mesh geometry={yard[0].body} material={mats.painted} castShadow receiveShadow />
        <mesh geometry={yard[0].glass} material={mats.glassOn} />
      </group>
      <Html position={[0, 6.6, 0]} center zIndexRange={[30, 0]}>
        <button onClick={onClick} className="sway parchment whitespace-nowrap px-3 py-1.5 text-base" style={{ fontFamily: 'var(--font-game)' }}>⚒ Workshop · Compiler</button>
      </Html>
    </group>
  );
}

/** A windmill whose sails turn with the breeze. */
function Windmill({ position, rotation, mats }: { position: THREE.Vector3; rotation: number; mats: Mats }) {
  const sails = useRef<THREE.Mesh>(null);
  const body = useMemo(() => windmill(), []);
  const sailGeo = useMemo(() => millSails(), []);
  useFrame((_, dt) => { if (sails.current) sails.current.rotation.z += dt * 0.6; });
  return (
    <group position={position} rotation-y={rotation}>
      <mesh geometry={body} material={mats.painted} castShadow receiveShadow />
      <mesh ref={sails} geometry={sailGeo} material={mats.painted} position={[0, 3.9, 1.0]} castShadow />
    </group>
  );
}

// ─────────────────────── Towns ───────────────────────

function Town({ placed, mats, focus, selected, accent, onHouse, onTown }: {
  placed: PlacedTown; mats: Mats; focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown'];
}) {
  const { town, center, angle } = placed;
  const zoomedIn = (focus.kind === 'town' && focus.townId === town.id) || (focus.kind === 'district' && town.districts.some(d => d.roadmapId === focus.roadmapId));
  const wellGeo = useMemo(() => well(), []);
  const millPos = useMemo(() => center.clone().add(new THREE.Vector3(Math.cos(angle) * 5.5, 0, Math.sin(angle) * 5.5)), [center, angle]);
  return (
    <group>
      {/* Cobbled town square with a well and the town banner */}
      <mesh position={[center.x, 0.06, center.z]} rotation-x={-Math.PI / 2} receiveShadow material={mats.plaza}><circleGeometry args={[3.4, 28]} /></mesh>
      <mesh position={[center.x, 0.08, center.z]} rotation-x={-Math.PI / 2}><ringGeometry args={[3.2, 3.6, 28]} /><meshStandardMaterial color="#a69c90" /></mesh>
      <mesh geometry={wellGeo} material={mats.painted} position={[center.x, 0, center.z]} castShadow receiveShadow />
      <mesh position={[center.x - 2.2, 1.8, center.z - 1.2]} castShadow><cylinderGeometry args={[0.07, 0.09, 3.6, 6]} /><meshStandardMaterial color="#5a3820" /></mesh>
      <mesh position={[center.x - 1.7, 3.1, center.z - 1.2]} castShadow><boxGeometry args={[1.0, 0.65, 0.04]} /><meshStandardMaterial color={town.color} roughness={0.7} /></mesh>
      <Windmill position={millPos} rotation={-angle + Math.PI / 2} mats={mats} />
      <Html position={[center.x, 5, center.z]} center distanceFactor={zoomedIn ? 16 : undefined} zIndexRange={[40, 0]}>
        <button onClick={() => onTown(town)} className={`sway flex items-center gap-2 whitespace-nowrap rounded-xl border-2 px-3 py-1.5 shadow-[3px_4px_0_rgba(0,0,0,0.55)] ${town.active ? 'border-[#140b05]' : 'border-[#3b2614]'}`}
          style={{ fontFamily: 'var(--font-game)', background: town.active ? town.color : 'linear-gradient(#f6e8c8,#e2c48f)', color: '#2a1a0c' }}>
          <span className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#2a1a0c] text-[11px]" style={{ background: town.active ? '#fff3dc' : town.color }}>{town.glyph}</span>
          <span className="text-base">{town.name}</span>
        </button>
      </Html>

      {placed.districts.map(pd => (
        <group key={pd.district.roadmapId}>
          <Path points={[center, pd.center, ...pd.houses.map(h => h.pos)]} material={mats.path} />
          {placed.districts.length > 1 && zoomedIn && (
            <Html position={[pd.center.x, 0.4, pd.center.z]} center distanceFactor={13} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
              <span className="ribbon whitespace-nowrap text-sm">{pd.district.levelName}</span>
            </Html>
          )}
          {pd.houses.map(ph => (
            <House key={ph.house.id} placed={ph} mats={mats} accent={accent}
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
  const accent = typeof window !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b8f03a' : '#b8f03a';

  const goal = useMemo(() => {
    if (focus.kind === 'town') {
      const t = placed.find(p => p.town.id === focus.townId);
      if (t) {
        const out = new THREE.Vector3(t.center.x, 0, t.center.z).normalize();
        return { target: t.center.clone(), offset: out.multiplyScalar(26).add(new THREE.Vector3(0, 28, 0)), key: `t:${t.town.id}` };
      }
    }
    if (focus.kind === 'district') {
      for (const t of placed) {
        const d = t.districts.find(x => x.district.roadmapId === focus.roadmapId);
        if (d) {
          const out = new THREE.Vector3(d.center.x, 0, d.center.z).normalize();
          return { target: d.center.clone(), offset: out.multiplyScalar(16).add(new THREE.Vector3(0, 15, 0)), key: `d:${focus.roadmapId}` };
        }
      }
    }
    return { target: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, 92, 104), key: 'world' };
  }, [focus, placed]);

  return (
    <div className={className || 'relative h-full w-full'}>
      <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ position: [0, 130, 140], fov: 40, near: 0.5, far: 2400 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMappingExposure = 1.08; }}>
        <Scene placed={placed} tod={tod} goal={goal} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} onWorkshop={onWorkshop} />
      </Canvas>
    </div>
  );
}

function Scene({ placed, tod, goal, focus, selected, accent, onHouse, onTown, onWorkshop }: {
  placed: PlacedTown[]; tod: TimeOfDay; goal: { target: THREE.Vector3; offset: THREE.Vector3; key: string };
  focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown']; onWorkshop: () => void;
}) {
  const night = tod === 'night';
  const mats = useMaterials(night);
  const sky = SKY[tod];
  // Trees and hills only care where towns are, not about progress: don't re-scatter them on every task.
  const shapeKey = placed.map(t => `${t.town.id}:${t.districts.map(d => d.houses.length).join(',')}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scenery = useMemo(() => placed, [shapeKey]);
  const roads = useMemo(() => scenery.map(t => {
    const mid = t.center.clone().multiplyScalar(0.5).add(new THREE.Vector3(Math.cos(t.angle + 1.2) * 4, 0, Math.sin(t.angle + 1.2) * 4));
    return [new THREE.Vector3(0, 0, 0).add(t.center.clone().normalize().multiplyScalar(9)), mid, t.center];
  }), [scenery]);
  const sun = useMemo(() => new THREE.Vector3(...sky.sunDir).normalize().multiplyScalar(160), [sky]);

  return (
    <>
      <fog attach="fog" args={[sky.fog, 220, 760]} />
      <Sky tod={tod} />
      {night && <Stars />}
      <hemisphereLight args={[night ? '#5a6aa8' : '#d8ecff', night ? '#2a3020' : '#6f8f45', sky.hemi]} />
      <directionalLight position={sun} intensity={sky.sun} color={sky.sunColor} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-100} shadow-camera-right={100} shadow-camera-top={100} shadow-camera-bottom={-100}
        shadow-camera-near={10} shadow-camera-far={420} shadow-bias={-0.0004} shadow-normalBias={0.04} />
      <ambientLight intensity={night ? 0.15 : 0.25} />

      <Island towns={scenery} />
      <Sea tod={tod} />
      <Boats mats={mats} />
      {roads.map((pts, i) => <Path key={i} points={pts} width={0.75} material={mats.road} />)}
      <Nature towns={scenery} mats={mats} />
      <Clouds tod={tod} />
      <Workshop mats={mats} onClick={onWorkshop} />
      {placed.map(t => (
        <Town key={t.town.id} placed={t} mats={mats} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} />
      ))}

      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={8} maxDistance={240} minPolarAngle={0.25} maxPolarAngle={1.25}
        enablePan panSpeed={0.9} screenSpacePanning={false} />
      <CameraRig goal={goal} />
    </>
  );
}
