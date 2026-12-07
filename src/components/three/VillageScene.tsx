'use client';
/**
 * Bitborne Archipelago: the whole curriculum as a ring of 3D islands around a harbour.
 *
 *   island    = a language          (each with its own landscape: forest, autumn, palms, blossom, pines, rock, volcanic)
 *   district  = a level on that island (Beginner, Intermediate, …)
 *   house     = a day                (lights and chimney smoke when cleared, a glowing marker on
 *                                     today's house, boarded up when locked)
 *   tower     = the boss day
 *   harbour   = the Compiler's Workshop, on the small island in the middle; ferries sail to every island
 *
 * Everything is procedural geometry (see kit.ts): no model or texture files. Buildings are
 * merged into one draw call each and trees/rocks are instanced. Labels and signs are DOM
 * elements (see Label.tsx) so text is crisp. Sky and water are the only blue things in Bitborne.
 */
import { OrbitControls, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import BugMonster from '@/components/BugMonster';
import Adventure from './Adventure';
import { createLabelTunnel, Label, LabelLayer, LabelTunnelProvider } from './Label';
import {
  balloon, beachHuts, blossomTree, boat, bush, cloudTexture, cottage, cropField, fluffyTree, harbourProps, lampPost, library, lighthouse, millSails, mountain, observatory, picketFence, stall, townHall,
  palmTree, pier, pineTree, pond, quarry, rng, tower, volcano, well, windmill,
} from './kit';
import { chart, traffic, useVoyage } from '@/game/voyage';
import { BEACH, coastFactor, coastFor, COVES, dockOf, hashId, HUB_ISLE, HUB_R, ISLE_R, type Isle, MAP_BOUND, PIER_LEN, SEA_BOUND, RING_R, shoreAt, W } from './world';

// ─────────────────────── Data in ───────────────────────

export type HouseState = 'done' | 'current' | 'locked';
export interface VillageHouse { id: string; dayIndex: number; title: string; state: HouseState; isBoss: boolean }
export interface VillageDistrict { roadmapId: string; levelName: string; houses: VillageHouse[]; enrolled: boolean; active: boolean }
export interface VillageTown { id: string; name: string; glyph: string; color: string; districts: VillageDistrict[]; active: boolean }

export type VillageFocus =
  | { kind: 'world' }
  | { kind: 'town'; townId: string }
  | { kind: 'district'; roadmapId: string }
  | { kind: 'dock'; townId: string };

export interface VillageProps {
  towns: VillageTown[];
  focus: VillageFocus;
  selected: { roadmapId: string; houseId: string } | null;
  onHouse: (town: VillageTown, district: VillageDistrict, house: VillageHouse) => void;
  onTown: (town: VillageTown) => void;
  onWorkshop: () => void;
  /** A village building was tapped (the shop, the library, the town hall, Byte's lab, the harbour office). */
  onCivic?: (kind: CivicKind) => void;
  /** The player's hero and boat (only on the village screen). */
  hero?: { island: string; name: string; color: string; onBoat: () => void };
  className?: string;
}


// ─────────────────────── Layout ───────────────────────

/**
 * Real-world scale: 1 unit = 1 metre, and the hero is 1.75 m tall. The building kit draws at
 * about a third of life size, so buildings and town furniture are drawn S times bigger: a
 * cottage is about 5 m wide and 6 m to the ridge, with a door a little over 2 m high.
 *
 * Each level is a street running out from the town square. Its houses (one per day, in order)
 * stand on both sides facing the street, each with a front garden, a picket fence and a path
 * to the door. The boss tower closes the end of the street.
 */
const S = 3;
const TREE_S = 2.3;            // trees 6–9 m tall
const SQUARE_R = 15;           // the cobbled square around the well
const STREET_START = 34;       // the first house of each street, from the square's centre
const SETBACK = 9.5;           // a house's centre from the middle of its street
const ROAD_W = 4.2;
const HOUSE_D = 1.3 * S;       // cottage depth
const ROAD_Y = 0.17;           // roads, paths and the square sit just above the grass

export type CivicKind = 'shop' | 'library' | 'hall' | 'lab' | 'harbour';
interface PlacedHouse { house: VillageHouse; pos: THREE.Vector3; yaw: number; front: THREE.Vector3; along: number; side: number }
interface PlacedDistrict { district: VillageDistrict; center: THREE.Vector3; dir: THREE.Vector3; start: THREE.Vector3; end: THREE.Vector3; lot: number; houses: PlacedHouse[] }
interface Civic { kind: CivicKind; pos: THREE.Vector3; yaw: number }
interface PlacedTown { town: VillageTown; center: THREE.Vector3; angle: number; districts: PlacedDistrict[]; isle: Isle; civic: Civic[] }

const yawTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
/** A spot on a town's island: an angle measured from the harbour-facing side, and a distance from the square's centre. */
function around(center: THREE.Vector3, angle: number, off: number, r: number) {
  const a = angle + Math.PI + off;
  return center.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
}

function layoutTowns(towns: VillageTown[]): PlacedTown[] {
  return towns.map((town, i) => {
    // First island sits at the front (towards the default camera).
    const angle = Math.PI / 2 + (i * Math.PI * 2) / towns.length;
    const center = new THREE.Vector3(Math.cos(angle) * RING_R, 0, Math.sin(angle) * RING_R);
    const isle: Isle = { id: town.id, x: center.x, z: center.z, r: ISLE_R, coast: coastFor(hashId(town.id)) };
    const n = town.districts.length;
    const districts = town.districts.map((district, k): PlacedDistrict => {
      const da = angle + Math.PI + (n === 1 ? 0 : (k - (n - 1) / 2) * (Math.PI * 0.62));
      const dir = new THREE.Vector3(Math.cos(da), 0, Math.sin(da)), across = new THREE.Vector3(-dir.z, 0, dir.x);
      const on = (along: number, lateral = 0) => center.clone().addScaledVector(dir, along).addScaledVector(across, lateral);
      const regular = district.houses.filter(h => !h.isBoss).length;
      // Fit the street between the square and the beach (the boss tower stays clear of the sand).
      const room = shoreAt(isle, da) - 12 - STREET_START;
      const lot = Math.min(11, room / Math.max(1, (regular - 1) / 2 + 0.9));
      let j = 0;
      const houses = district.houses.map((house): PlacedHouse => {
        if (house.isBoss) {
          const along = STREET_START + ((regular - 1) * lot) / 2 + lot * 0.9, front = dir.clone().negate();
          return { house, pos: on(along), yaw: Math.atan2(front.x, front.z), front, along, side: 0 };
        }
        const side = j % 2 ? 1 : -1, along = STREET_START + (j * lot) / 2;
        j++;
        const front = across.clone().multiplyScalar(-side);
        return { house, pos: on(along, side * SETBACK), yaw: Math.atan2(front.x, front.z), front, along, side };
      });
      const last = Math.max(STREET_START, ...houses.map(h => h.along));
      return { district, center: on(STREET_START - 9), dir, start: on(SQUARE_R - 1), end: on(last), lot, houses };
    });
    // The buildings around the square, each with a job, and the harbour office beside the pier road.
    const civic: Civic[] = (['shop', 'library', 'hall', 'lab'] as const).map((kind, c) => {
      const pos = around(center, angle, [0.14, -0.14, 0.62, -0.62][c] * Math.PI, 27);
      return { kind, pos, yaw: yawTo(pos, center) };
    });
    const dock = dockOf(isle), side = new THREE.Vector3(-dock.inward.z, 0, dock.inward.x);
    civic.push({ kind: 'harbour', pos: dock.pierStart.clone().addScaledVector(dock.inward, -12).addScaledVector(side, -9), yaw: Math.atan2(side.x, side.z) });
    return { town, center, angle, districts, isle, civic };
  });
}

/** Where to stand in a district: on the front path of today's house (else the next one to do, else the last). */
function standSpot(d: PlacedDistrict) {
  const h = d.houses.find(x => x.house.state === 'current') ?? d.houses.find(x => x.house.state !== 'done') ?? d.houses[d.houses.length - 1];
  const pos = h.pos.clone().addScaledVector(h.front, h.house.isBoss ? 8 : HOUSE_D / 2 + 2.4);
  return { pos, front: h.front, street: h.pos.clone().addScaledVector(h.front, h.side ? SETBACK : 12) };
}
/** The district the hero calls home on an island: the track being played, else one they joined, else the first. */
const homeDistrict = (t?: PlacedTown) => t?.districts.find(x => x.district.active) ?? t?.districts.find(x => x.district.enrolled) ?? t?.districts[0];

/** Each island's own landscape, so every language feels like a different place. */
interface Biome { grass: [string, string, string]; sand: string; hill: string; trees: Partial<Record<TreeKind, number>>; rocks: number; flowers: number }
type TreeKind = 'fluffy' | 'autumn' | 'pine' | 'blossom' | 'palm';
const BIOMES: Record<string, Biome> = {
  python: { grass: ['#7cc84a', '#5fae3a', '#a7d65a'], sand: '#efd59f', hill: '#74bd45', trees: { fluffy: 0.6, pine: 0.3, autumn: 0.1 }, rocks: 6, flowers: 60 },
  js: { grass: ['#a9c64a', '#8fae38', '#c9d65a'], sand: '#f0d6a0', hill: '#9cbc45', trees: { autumn: 0.65, fluffy: 0.35 }, rocks: 6, flowers: 40 },
  html: { grass: ['#9ad25a', '#82c048', '#c4e070'], sand: '#f6e2b0', hill: '#8ecb55', trees: { palm: 0.75, fluffy: 0.25 }, rocks: 4, flowers: 40 },
  css: { grass: ['#86d05c', '#6fbf4a', '#b3e07a'], sand: '#f3dcab', hill: '#7fca58', trees: { blossom: 0.7, fluffy: 0.3 }, rocks: 3, flowers: 160 },
  java: { grass: ['#6aa944', '#55943a', '#86bf55'], sand: '#e8cf98', hill: '#5f9e3f', trees: { pine: 0.85, fluffy: 0.15 }, rocks: 10, flowers: 30 },
  c: { grass: ['#93ad6a', '#7d9a58', '#aebf82'], sand: '#e2cfa2', hill: '#9a9585', trees: { pine: 0.5, fluffy: 0.5 }, rocks: 34, flowers: 20 },
  cpp: { grass: ['#76736a', '#5e5b54', '#8d897d'], sand: '#cdbb95', hill: '#55524b', trees: { pine: 0.7, autumn: 0.3 }, rocks: 40, flowers: 8 },
};
const biomeOf = (id: string): Biome => BIOMES[id] ?? BIOMES.python;

/** Where an island's landmark stands: in the wide gap between two streets, out towards the coast. */
const landmarkSpot = (t: PlacedTown) => around(t.center, t.angle, Math.PI * 0.62, 29 * W);
/** The windmill stands among the fields, in the gap on the other side. */
const millSpot = (t: PlacedTown) => around(t.center, t.angle, -Math.PI * 0.62, 72);
function fieldSpots(t: PlacedTown) {
  return ([[-0.62, 48], [-0.5, 90], [-0.74, 90]] as const).map(([o, r]) => {
    const pos = around(t.center, t.angle, o * Math.PI, r);
    return { pos, yaw: yawTo(pos, t.center) };
  });
}
/** Ground the forest must leave clear for the landmark, the windmill and the fields. */
function extraKeepOut(t: PlacedTown) {
  return [{ p: landmarkSpot(t), d: 20 }, { p: millSpot(t), d: 8 }, ...fieldSpots(t).map(f => ({ p: f.pos, d: 13 }))];
}
const HUB_LIGHTHOUSE = new THREE.Vector3(40, 0, -34);
const HUB_FREE = [new THREE.Vector3(0, 0, 0), HUB_LIGHTHOUSE];


/** Every landmass: the language islands, the harbour hub and the pirate coves. Used by the sea for its shoreline foam. */
function islandsOf(towns: PlacedTown[]): Isle[] {
  return [...towns.map(t => t.isle), HUB_ISLE, ...COVES];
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
    road: new THREE.MeshStandardMaterial({ color: '#bba98d', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }),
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
  return <mesh material={mat} renderOrder={-1}><sphereGeometry args={[3400 * W, 48, 24]} /></mesh>;
}

function Stars() {
  const geo = useMemo(() => {
    const r = rng(99), pts: number[] = [];
    for (let i = 0; i < 1100; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(0.1 + r() * 0.9);
      const R = 3300 * W;
      pts.push(Math.sin(ph) * Math.cos(th) * R, Math.cos(ph) * R, Math.sin(ph) * Math.sin(th) * R);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#fff6e6" size={1.8} sizeAttenuation={false} fog={false} /></points>;
}

// ─────────────────────── Sea ───────────────────────

const MAX_ISLES = 12;
const TERMS = 5;

/**
 * Stylised water: shallow turquoise around every island fading to deep blue between them,
 * foam that laps at each beach in waves, drifting ripples, sun sparkles and gentle swell.
 */
function Sea({ tod, isles }: { tod: TimeOfDay; isles: Isle[] }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      time: { value: 0 }, isles: { value: Array.from({ length: MAX_ISLES }, () => new THREE.Vector3(9999, 9999, 0)) },
      coastA: { value: new Array(MAX_ISLES * TERMS).fill(0) }, coastP: { value: new Array(MAX_ISLES * TERMS).fill(0) },
      coastL: { value: Array.from({ length: MAX_ISLES }, () => new THREE.Vector2(0, 1)) },
      shallow: { value: new THREE.Color('#62dfe0') }, middle: { value: new THREE.Color('#25a9d6') }, deep: { value: new THREE.Color('#1468ad') },
      foam: { value: new THREE.Color('#ffffff') }, light: { value: 1 },
    },
    vertexShader: `
      uniform float time;
      varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        w.y += sin(w.x * 0.06 + time * 0.9) * 0.22 + cos(w.z * 0.05 - time * 0.7) * 0.18;
        vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #define MAX_ISLES ${MAX_ISLES}
      #define TERMS ${TERMS}
      uniform float coastA[MAX_ISLES * TERMS]; uniform float coastP[MAX_ISLES * TERMS]; uniform vec2 coastL[MAX_ISLES];
      uniform float time; uniform vec3 isles[MAX_ISLES]; uniform vec3 shallow; uniform vec3 middle; uniform vec3 deep; uniform vec3 foam; uniform float light;
      varying vec3 vWorld;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
      void main(){
        // Distance to the nearest shore, and the angle around that island (for foam variation).
        float d = 1e5; vec2 rel = vec2(1.0, 0.0);
        for (int i = 0; i < MAX_ISLES; i++) {
          vec2 c = isles[i].xy;
          vec2 rr = vWorld.xz - c;
          float a0 = atan(rr.y, rr.x), cs = 0.0, ct = 0.0;
          for (int k = 0; k < TERMS; k++) { float A = coastA[i * TERMS + k]; cs += A * cos(float(k + 1) * a0 + coastP[i * TERMS + k]); ct += A; }
          float hh = clamp(cs / max(ct, 1e-4) / 0.65 * 0.5 + 0.5, 0.0, 1.0);
          float f = coastL[i].y + coastL[i].x * hh * hh * 1.6;
          float di = length(rr) - (isles[i].z * f + ${BEACH.toFixed(2)});
          if (di < d) { d = di; rel = vWorld.xz - c; }
        }
        float ang = atan(rel.y, rel.x);
        vec3 col = mix(shallow, middle, smoothstep(0.0, 12.0, d));
        col = mix(col, deep, smoothstep(12.0, 55.0, d));
        vec2 q = vWorld.xz * vec2(0.018, 0.036) + vec2(time * 0.03, time * 0.015);
        float n = noise(q) * 0.6 + noise(q * 2.3 - time * 0.07) * 0.4;
        col += smoothstep(0.7, 0.8, n) * 0.07 * light;
        col -= smoothstep(0.32, 0.18, n) * 0.035;
        float edge = 1.6 + noise(vec2(ang * 10.0, time * 0.4)) * 1.6;
        float shoreFoam = 1.0 - smoothstep(edge * 0.6, edge, d);
        float wave = sin(d * 1.15 + time * 1.7 + noise(vec2(ang * 7.0, 0.0)) * 3.0);
        float rolling = smoothstep(0.86, 0.98, wave) * (1.0 - smoothstep(2.0, 10.0, d)) * smoothstep(0.35, 0.6, noise(vec2(ang * 16.0, d * 0.3 + time * 0.2)));
        col = mix(col, foam, clamp(shoreFoam + rolling, 0.0, 1.0) * 0.9);
        float sp = noise(vWorld.xz * 0.7 + time * 0.5) * noise(vWorld.xz * 1.1 - time * 0.45);
        col += smoothstep(0.8, 0.9, sp) * 0.22 * light * smoothstep(4.0, 20.0, d) * (1.0 - smoothstep(60.0, 260.0, length(cameraPosition - vWorld)));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }), []);
  useEffect(() => {
    isles.slice(0, MAX_ISLES).forEach((s, i) => {
      mat.uniforms.isles.value[i].set(s.x, s.z, s.r);
      s.coast.a.forEach((a, k) => { mat.uniforms.coastA.value[i * TERMS + k] = a; mat.uniforms.coastP.value[i * TERMS + k] = s.coast.p[k]; });
      mat.uniforms.coastL.value[i].set(s.coast.lobe, s.coast.floor);
    });
  }, [mat, isles]);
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
      <planeGeometry args={[7000 * W, 7000 * W, 400, 400]} />
    </mesh>
  );
}

/** Ferries sail back and forth between the harbour and each island; a few ships circle further out. */
function Boats({ mats, towns }: { mats: Mats; towns: PlacedTown[] }) {
  const sails = ['#fff3dc', '#ff8a2a', '#ffd23f', '#ff5fa8', '#fff3dc', '#b8f03a', '#ff4d2e'];
  const boats = useMemo(() => {
    const r = rng(31);
    const ferries = towns.map((t, i) => {
      const dir = t.center.clone().normalize();
      const from = dir.clone().multiplyScalar(HUB_R + BEACH + 3).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(4));
      // The ferry ties up on the far side of the pier from the player's ship, well clear of it.
      const to = t.center.clone().sub(dir.clone().multiplyScalar(dockOf(t.isle).edge + BEACH + 4)).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(10));
      return { kind: 'ferry' as const, geo: boat(sails[i % sails.length]), from, to, speed: (0.035 + r() * 0.02) / 2, phase: r(), scale: 2.8 };
    });
    const outer = [0, 1, 2].map(i => ({ kind: 'orbit' as const, geo: boat(sails[(i + 3) % sails.length]), radius: RING_R + ISLE_R + (26 + i * 9) * W, speed: 0.006 * (i % 2 ? 1 : -1), phase: r() * 6.3, scale: 3.2 }));
    return [...ferries, ...outer];
  }, [towns]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  // Each boat's own state, so a bump from the player can turn it around mid-trip.
  const state = useRef(boats.map(b => ({ p: b.kind === 'ferry' ? b.phase : b.phase, dir: 1, cool: 0 })));
  useEffect(() => {
    state.current = boats.map(b => ({ p: b.phase, dir: 1, cool: 0 }));
    return () => { boats.forEach((_, i) => { delete traffic[`boat${i}`]; }); };
  }, [boats]);
  useFrame(({ clock }, rawDt) => {
    const t = clock.elapsedTime, dt = Math.min(rawDt, 1 / 30);
    boats.forEach((b, i) => {
      const m = refs.current[i], st = state.current[i];
      if (!m || !st) return;
      const key = `boat${i}`, tr = traffic[key];
      st.cool = Math.max(0, st.cool - dt);
      if (tr?.bumped) { tr.bumped = false; if (st.cool === 0) { st.dir *= -1; st.cool = 1.5; } }
      const bob = -1.05 + Math.sin(t * 1.4 + i) * 0.12;
      if (b.kind === 'ferry') {
        // Back and forth between harbour and island, easing at each end like docking.
        st.p += st.dir * b.speed * dt;
        if (st.p > 1) { st.p = 1; st.dir = -1; } else if (st.p < 0) { st.p = 0; st.dir = 1; }
        const e = st.p * st.p * (3 - 2 * st.p);
        m.position.lerpVectors(b.from, b.to, e).setY(bob);
        // Facing the way it's going (worked out from the two ends, without making new vectors every frame).
        const hx = (b.to.x - b.from.x) * st.dir, hz = (b.to.z - b.from.z) * st.dir;
        m.rotation.set(Math.sin(t * 1.1 + i) * 0.05, Math.atan2(-hz, hx), Math.sin(t * 0.9 + i * 2) * 0.07);
      } else {
        st.p += b.speed * st.dir * dt;
        const a = st.p, fwd = b.speed * st.dir > 0;
        m.position.set(Math.cos(a) * b.radius, bob, Math.sin(a) * b.radius);
        m.rotation.set(Math.sin(t * 1.1 + i) * 0.05, -a + (fwd ? -Math.PI / 2 : Math.PI / 2), Math.sin(t * 0.9 + i * 2) * 0.07);
      }
      traffic[key] = { x: m.position.x, z: m.position.z, r: 1.6 * b.scale, bumped: false };
    });
  });
  return <>{boats.map((b, i) => <mesh key={i} ref={el => { refs.current[i] = el; }} geometry={b.geo} material={mats.painted} scale={b.scale} castShadow />)}</>;
}

// ─────────────────────── Islands ───────────────────────

/** One island: grass with colour variation and gentle bumps, a sloping sand beach, and a few hills. */
/** Pushes every vertex of a ring-shaped geometry out to follow the island's coastline. */
function bendToCoast(g: THREE.BufferGeometry, isle: Isle, mode: 'scale' | 'offset') {
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i), lz = pos.getZ(i), d = Math.hypot(lx, lz);
    if (d < 0.5) continue;
    const f = coastFactor(isle.coast, Math.atan2(lz, lx));
    const nd = mode === 'scale' ? d * f : d + isle.r * (f - 1);
    pos.setX(i, (lx / d) * nd); pos.setZ(i, (lz / d) * nd);
  }
  g.computeVertexNormals();
  return g;
}

function IslandLand({ isle, biome, seed, avoid }: { isle: Isle; biome: Biome; seed: number; avoid: THREE.Vector3[] }) {
  const { x, z, r: radius } = isle;
  const grass = useMemo(() => {
    const g = new THREE.RingGeometry(0.2, radius + 0.6, 220, 48);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    const [a, b, y] = biome.grass.map(h => new THREE.Color(h));
    const sandy = new THREE.Color(biome.sand);
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i), lz = pos.getZ(i), wx = lx + x, wz = lz + z;
      const n = Math.sin(wx * 0.11) * Math.cos(wz * 0.13) * 0.5 + Math.sin(wx * 0.031 + wz * 0.027) * 0.5;
      const edge = Math.hypot(lx, lz) / (radius + 0.6);
      c.copy(a).lerp(b, Math.max(0, n) * 0.8).lerp(y, Math.max(0, -n) * 0.5);
      if (edge > 0.97) c.lerp(sandy, 0.75);
      col.set([c.r, c.g, c.b], i * 3);
      pos.setY(i, edge < 0.95 ? n * 0.16 : 0);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return bendToCoast(g, isle, 'scale');
  }, [isle, x, z, radius, biome]);
  const sand = useMemo(() => bendToCoast(new THREE.CylinderGeometry(radius + 0.5, radius + BEACH + 2.9, 1.6, 160, 1, true), isle, 'offset'), [isle, radius]);
  const shelf = useMemo(() => bendToCoast(new THREE.CylinderGeometry(radius + BEACH + 2.9, radius + BEACH + 4.5, 1.6, 96, 1, true), isle, 'offset'), [isle, radius]);
  const hills = useMemo(() => {
    const r = rng(seed), out: [number, number, number][] = [];
    let tries = 0;
    while (out.length < 4 * W && tries++ < 1200) {
      const a = r() * Math.PI * 2, d = shoreAt(isle, a) * (0.45 + r() * 0.4);
      const hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d;
      if (avoid.some(p => p.distanceTo(new THREE.Vector3(hx, 0, hz)) < 30)) continue;
      out.push([hx, hz, (2 + r() * 2.5) * 1.8]);
    }
    return out;
  }, [isle, x, z, seed, avoid]);
  return (
    <group>
      <mesh geometry={grass} position={[x, 0, z]} receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
      <mesh geometry={sand} position={[x, -0.85, z]} receiveShadow><meshStandardMaterial color={biome.sand} roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={shelf} position={[x, -2.4, z]}><meshStandardMaterial color={biome.sand} side={THREE.DoubleSide} /></mesh>
      {hills.map(([hx, hz, s], i) => (
        <mesh key={i} position={[hx, -0.25, hz]} scale={[s, s * 0.34, s]} receiveShadow castShadow>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color={biome.hill} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

/** A straight road with stone kerbs, laid just above the grass. */
function Road({ from, to, width = ROAD_W, material }: { from: THREE.Vector3; to: THREE.Vector3; width?: number; material: THREE.Material }) {
  const len = Math.hypot(to.x - from.x, to.z - from.z);
  return (
    <group position={[(from.x + to.x) / 2, ROAD_Y, (from.z + to.z) / 2]} rotation-y={Math.atan2(to.x - from.x, to.z - from.z)}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={material}><planeGeometry args={[width, len]} /></mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[s * (width / 2 + 0.12), 0.02, 0]} receiveShadow><boxGeometry args={[0.24, 0.12, len]} /><meshStandardMaterial color="#a69c90" roughness={0.95} /></mesh>
      ))}
      {[-1, 1].map(s => <mesh key={`e${s}`} rotation-x={-Math.PI / 2} position={[0, -0.005, (s * len) / 2]} material={material}><circleGeometry args={[width / 2, 20]} /></mesh>)}
    </group>
  );
}

// ─────────────────────── Trees, bushes, rocks, flowers ───────────────────────

function Scatter({ geo, material, matrices, tint, shadows = true }: { geo: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[]; tint?: (i: number) => string; shadows?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    matrices.forEach((m, i) => { mesh.setMatrixAt(i, m); if (tint) mesh.setColorAt(i, c.set(tint(i))); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere(); // around these instances only, so off-screen groups are skipped
  }, [matrices, tint]);
  if (!matrices.length) return null;
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} castShadow={shadows} receiveShadow={shadows} />;
}

/**
 * Trees, bushes, rocks and flowers on every island, chosen by that island's biome. Each island
 * gets its own instanced meshes, so islands outside the view are skipped entirely (frustum culled).
 * Roads, houses, the landmark and the fields are kept clear.
 */
type NatureKind = TreeKind | 'bush' | 'rock' | 'flower';
function Nature({ towns, mats }: { towns: PlacedTown[]; mats: Mats }) {
  const islands = useMemo(() => {
    const r = rng(2024);
    const empty = (): Record<NatureKind, THREE.Matrix4[]> => ({ fluffy: [], autumn: [], pine: [], blossom: [], palm: [], bush: [], rock: [], flower: [] });
    const roadKeepOut = (a: THREE.Vector3, b: THREE.Vector3, d: number) => {
      const n = Math.max(1, Math.ceil(a.distanceTo(b) / 4));
      return Array.from({ length: n + 1 }, (_, i) => ({ p: a.clone().lerp(b, i / n), d }));
    };
    const lands = [
      ...towns.map(t => ({
        c: t.center, isle: t.isle, biome: biomeOf(t.town.id), trees: 240 * W + 80,
        keepOut: [
          { p: t.center, d: SQUARE_R + 6 }, ...extraKeepOut(t), ...t.civic.map(c => ({ p: c.pos, d: 11 })),
          ...t.districts.flatMap(d => [...d.houses.map(h => ({ p: h.pos, d: h.house.isBoss ? 10 : 9.5 })), ...roadKeepOut(d.start, d.end, ROAD_W / 2 + 5.5)]),
          ...roadKeepOut(t.center, dockOf(t.isle).pierStart, ROAD_W / 2 + 3),
        ],
      })),
      { c: new THREE.Vector3(0, 0, 0), isle: HUB_ISLE, biome: BIOMES.html, keepOut: [{ p: new THREE.Vector3(0, 0, 0), d: 24 }, { p: HUB_LIGHTHOUSE, d: 9 }], trees: 45 * W * 2 },
    ];
    return lands.map(land => {
      const out = empty();
      const put = (list: THREE.Matrix4[], x: number, z: number, s: number, y = 0) =>
        list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.3), new THREE.Vector3(s, s, s)));
      const probe = new THREE.Vector3();
      const free = (x: number, z: number) => { probe.set(x, 0, z); return land.keepOut.every(k => k.p.distanceTo(probe) > k.d); };
      const spot = (minF: number, maxF: number) => {
        const a = r() * Math.PI * 2, d = shoreAt(land.isle, a) * (minF + Math.sqrt(r()) * (maxF - minF));
        return [land.c.x + Math.cos(a) * d, land.c.z + Math.sin(a) * d] as const;
      };
      const kinds = Object.entries(land.biome.trees) as [TreeKind, number][];
      let placed = 0, tries = 0;
      while (placed < land.trees && tries++ < land.trees * 12) {
        const [x, z] = spot(0, 0.92);
        if (!free(x, z)) continue;
        let k = r(), kind: TreeKind = kinds[0][0];
        for (const [name, w] of kinds) { if (k < w) { kind = name; break; } k -= w; }
        put(out[kind], x, z, (0.8 + r() * 0.55) * TREE_S);
        placed++;
      }
      for (let i = 0, t = 0; i < 55 * W * 1.5 && t < 6000; t++) { const [x, z] = spot(0.15, 0.95); if (free(x, z)) { put(out.bush, x, z, (0.9 + r() * 0.6) * 1.8); i++; } }
      for (let i = 0, t = 0; i < land.biome.rocks * 2 * W * 1.5 && t < 6000; t++) {
        const [x, z] = spot(0.2, 0.98);
        if (!free(x, z)) continue;
        out.rock.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 6, r())), new THREE.Vector3(0.8 + r() * 1.6, 0.5 + r() * 0.9, 0.8 + r() * 1.6)));
        i++;
      }
      for (let i = 0, t = 0; i < land.biome.flowers * 3 * W * 2 && t < 9000; t++) { const [x, z] = spot(0.1, 0.95); if (free(x, z)) { put(out.flower, x, z, (0.7 + r() * 0.6) * 1.4, 0.15); i++; } }
      return out;
    });
  }, [towns]);
  const g = useMemo(() => {
    const rock = new THREE.DodecahedronGeometry(1, 0);
    rock.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rock.attributes.position.count * 3).fill(1), 3));
    return { fluffy: fluffyTree(false), autumn: fluffyTree(true), pine: pineTree(), blossom: blossomTree(), palm: palmTree(), bush: bush(), rock, flower: new THREE.IcosahedronGeometry(0.09, 0) };
  }, []);
  const flowerMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.7 }), []);
  const tints = ['#ffffff', '#f2fff0', '#e9f7df', '#fffbe8'];
  const flowerColors = ['#ff5fa8', '#ffd23f', '#ffffff', '#ff8a2a', '#ff4d2e'];
  return (
    <group>
      {islands.map((sets, n) => (
        <group key={n}>
          <Scatter geo={g.fluffy} material={mats.painted} matrices={sets.fluffy} tint={i => tints[i % 4]} />
          <Scatter geo={g.autumn} material={mats.painted} matrices={sets.autumn} tint={i => tints[(i + 2) % 4]} />
          <Scatter geo={g.pine} material={mats.painted} matrices={sets.pine} tint={i => tints[(i + 1) % 4]} />
          <Scatter geo={g.blossom} material={mats.painted} matrices={sets.blossom} />
          <Scatter geo={g.palm} material={mats.painted} matrices={sets.palm} />
          <Scatter geo={g.bush} material={mats.painted} matrices={sets.bush} />
          <Scatter geo={g.rock} material={mats.rock} matrices={sets.rock} tint={i => (i % 3 ? '#a49a8e' : '#bcb2a6')} />
          <Scatter geo={g.flower} material={flowerMat} matrices={sets.flower} tint={i => flowerColors[i % 5]} shadows={false} />
        </group>
      ))}
    </group>
  );
}

// ─────────────────────── Clouds ───────────────────────

/**
 * Fluffy clouds made of soft billboard puffs, circling the archipelago so they frame it
 * instead of covering it. Their puffs slowly swell and settle so they never look frozen.
 * A ring of big, faint clouds sits on the horizon for depth.
 */
function Clouds({ tod }: { tod: TimeOfDay }) {
  const tex = useMemo(() => cloudTexture(), []);
  const color = tod === 'night' ? '#8d97bd' : tod === 'golden' ? '#ffe4cc' : '#ffffff';
  const clouds = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 22 }, (_, i) => ({
      a: (i / 22) * Math.PI * 2 + r() * 0.2, d: RING_R + ISLE_R + (70 + r() * 170) * W, y: (55 + r() * 50) * 2, speed: 0.002 + r() * 0.002, scale: (1.2 + r() * 1.0) * 2,
      puffs: Array.from({ length: 6 + Math.floor(r() * 5) }, () => ({ x: (r() - 0.5) * 30, y: (r() - 0.3) * 6, z: (r() - 0.5) * 12, s: 14 + r() * 14, ph: r() * 6.3 })),
    }));
  }, []);
  const horizon = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 + r() * 0.2, d = (2000 + r() * 500) * W;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: (120 + r() * 160) * W, s: (420 + r() * 380) * W };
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
          <spriteMaterial map={tex} color={color} transparent depthWrite={false} opacity={0.7} fog={false} />
        </sprite>
      ))}
    </group>
  );
}

// ─────────────────────── Life: smoke and markers ───────────────────────

/** Chimney smoke: soft puffs that rise, drift, grow and fade, on a loop. */
function Smoke({ at, scale = 1 }: { at: [number, number, number]; scale?: number }) {
  const tex = useMemo(() => cloudTexture(), []);
  const puffs = useRef<(THREE.Sprite | null)[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.3 + i / 4) % 1;
      m.position.set(at[0] + (Math.sin(t * 5 + i) * 0.15 + t * 0.4) * scale, at[1] + t * 2.2 * scale, at[2]);
      m.scale.setScalar((0.35 + t * 1.1) * scale);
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
  const { house, pos, yaw } = placed;
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => {
    const target = hover || selected ? 1.05 : 1;
    if (g.current) g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 10, dt) );
  });
  const locked = house.state === 'locked', done = house.state === 'done', current = house.state === 'current';
  const lit = done || current;
  const variant = variantOf(house.id);
  const geo = useMemo(() => house.isBoss
    ? tower({ roof: done ? '#5fae3a' : locked ? '#6a5c50' : '#d9442e', locked })
    : cottage({ roof, locked, variant, w: 1.45 + (variant % 3) * 0.12, h: 0.95 + (variant % 2) * 0.12 }), [house.isBoss, done, locked, roof, variant]);
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  const out = () => { setHover(false); document.body.style.cursor = ''; };
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick(); };

  return (
    <group position={pos} rotation-y={yaw}>
      <group ref={g} onPointerOver={over} onPointerOut={out} onClick={click}>
        <group scale={S}>
          <mesh geometry={geo.body} material={mats.painted} castShadow receiveShadow />
          <mesh geometry={geo.glass} material={lit ? mats.glassOn : mats.glassOff} />
          {done && !house.isBoss && <Smoke at={[(variant % 2 ? 1 : -1) * 0.45, 2.2, -0.18]} />}
          {current && <Marker color={accent} height={house.isBoss ? 7.4 : 3.4} />}
        </group>
      </group>
      {house.isBoss && !done && (
        <Label position={[0, 7.9 * S, 0]} distanceFactor={14 * S} zMax={30}>
          <div className={locked ? 'opacity-60 grayscale' : ''}><BugMonster size={46} /></div>
        </Label>
      )}
      {/* Mounted only for the district in view (which changes rarely); hover just shows/hides the title,
          because mounting and unmounting labels on every hover is wasteful. */}
      {showLabel && (
        <Label position={[0, 0.4, house.isBoss ? 7 : HOUSE_D / 2 + 3.6]} distanceFactor={9 * S} zMax={25}>
          <div className="flex flex-col items-center gap-1 whitespace-nowrap">
            <span className="grid h-7 min-w-7 place-items-center rounded-full border-2 border-[#3b2614] px-1.5 text-sm text-[#3b2614] shadow-[2px_3px_0_rgba(0,0,0,0.5)]"
              style={{ fontFamily: 'var(--font-game)', background: done ? '#b8f03a' : current ? '#ffd23f' : '#e5c992' }}>{done ? '✓' : house.dayIndex}</span>
            <span className={`parchment rounded-lg px-2 py-0.5 text-xs transition-opacity ${hover || selected ? 'opacity-100' : 'opacity-0'}`} style={{ fontFamily: 'var(--font-game)' }}>{house.title}</span>
          </div>
        </Label>
      )}
    </group>
  );
});

/** What each village building is for. */
const CIVIC: Record<CivicKind, { name: string; does: string; height: number }> = {
  shop: { name: 'Trading Post', does: 'Shop', height: 8.5 },
  library: { name: 'Library', does: 'Read and learn', height: 11 },
  hall: { name: 'Town Hall', does: 'Profile', height: 18 },
  lab: { name: 'Byte\'s Lab', does: 'Ask Byte', height: 11.5 },
  harbour: { name: 'Harbour Office', does: 'Set sail', height: 8 },
};

/** A village building with a job: tap it (or its sign) to open what it is for. */
function CivicBuilding({ civic, roof, mats, showLabel, onClick }: { civic: Civic; roof: string; mats: Mats; showLabel: boolean; onClick: () => void }) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => { if (g.current) g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, hover ? 1.04 : 1, 10, dt)); });
  const parts = useMemo((): { b: { body: THREE.BufferGeometry; glass: THREE.BufferGeometry }; p: [number, number, number] }[] => {
    switch (civic.kind) {
      case 'shop': return [{ b: cottage({ roof: '#c0582f', locked: false, variant: 3, w: 2.2, d: 1.6, h: 1.15, props: false }), p: [0, 0, 0] }, { b: stall(), p: [0, 0, 0.8] }];
      case 'library': return [{ b: library(), p: [0, 0, 0] }];
      case 'hall': return [{ b: townHall('#6e5648'), p: [0, 0, 0] }];
      case 'lab': return [{ b: cottage({ roof: '#5d7a3a', locked: false, variant: 2, w: 2.0, d: 1.5, h: 1.05, props: false }), p: [-0.7, 0, 0] }, { b: observatory(), p: [1.25, 0, -0.1] }];
      default: return [{ b: cottage({ roof: '#7a3b2a', locked: false, variant: 5, w: 2.0, d: 1.4, h: 0.95, props: false }), p: [0, 0, 0] }, { b: harbourProps(), p: [0, 0, 0] }];
    }
  }, [civic.kind, roof]);
  const info = CIVIC[civic.kind];
  return (
    <group position={civic.pos} rotation-y={civic.yaw}>
      <group ref={g} onClick={e => { e.stopPropagation(); onClick(); }}
        onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
        <group scale={S}>
          {parts.map((part, i) => (
            <group key={i} position={part.p}>
              <mesh geometry={part.b.body} material={mats.painted} castShadow receiveShadow />
              <mesh geometry={part.b.glass} material={mats.glassOn} />
            </group>
          ))}
        </group>
      </group>
      {showLabel && (
        <Label position={[0, info.height, 0]} zMax={22} interactive>
          <button onClick={onClick} className="parchment whitespace-nowrap px-2.5 py-1 text-sm" style={{ fontFamily: 'var(--font-game)' }}>{info.name} · {info.does}</button>
        </Label>
      )}
    </group>
  );
}

/** The Workshop on the harbour island: the Compiler. A big timber hall with a spinning gear sign, an anvil and supplies. */
function Workshop({ mats, onClick, showLabel }: { mats: Mats; onClick: () => void; showLabel: boolean }) {
  const gear = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const hall = useMemo(() => cottage({ roof: '#c0582f', locked: false, variant: 1, w: 4.4, d: 3.2, h: 2.2 }), []);
  const shed = useMemo(() => cottage({ roof: '#d9a13a', locked: false, variant: 4, w: 1.4, d: 1.2, h: 0.9 }), []);
  useFrame((_, dt) => { if (gear.current) gear.current.rotation.z += dt * (hover ? 2.5 : 0.6); });
  const enter = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  return (
    <group scale={2.2} onClick={e => { e.stopPropagation(); onClick(); }} onPointerOver={enter} onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
      <mesh position={[0, 0.05, 0]} rotation-x={-Math.PI / 2} receiveShadow material={mats.plaza}><circleGeometry args={[8.5, 40]} /></mesh>
      <mesh position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[8.1, 8.7, 40]} /><meshStandardMaterial color="#a69c90" /></mesh>
      <group scale={1.25}>
        <mesh geometry={hall.body} material={mats.painted} castShadow receiveShadow />
        <mesh geometry={hall.glass} material={mats.glassOn} />
      </group>
      <Smoke at={[2.3, 5.1, -0.3]} />
      <mesh ref={gear} position={[0, 2.35, 2.12]} castShadow>
        <torusGeometry args={[0.55, 0.18, 8, 12]} />
        <meshStandardMaterial color="#f5b32f" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[2.6, 0.35, 2.6]} castShadow><cylinderGeometry args={[0.4, 0.45, 0.7, 10]} /><meshStandardMaterial color="#7a4d29" /></mesh>
      <mesh position={[2.6, 0.85, 2.6]} castShadow><boxGeometry args={[0.8, 0.3, 0.35]} /><meshStandardMaterial color="#5c5f66" metalness={0.6} roughness={0.4} /></mesh>
      <group position={[-4.2, 0, 1.8]} rotation-y={0.6}>
        <mesh geometry={shed.body} material={mats.painted} castShadow receiveShadow />
        <mesh geometry={shed.glass} material={mats.glassOn} />
      </group>
      {showLabel && <Label position={[0, 6.6, 0]} zMax={30} interactive>
        <button onClick={onClick} className="sway parchment whitespace-nowrap px-3 py-1.5 text-base" style={{ fontFamily: 'var(--font-game)' }}>Workshop · Compiler</button>
      </Label>}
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
    <group position={position} rotation-y={rotation} scale={S}>
      <mesh geometry={body} material={mats.painted} castShadow receiveShadow />
      <mesh ref={sails} geometry={sailGeo} material={mats.painted} position={[0, 3.9, 1.0]} castShadow />
    </group>
  );
}

/** A wooden pier from an island's beach out towards the harbour. */
function Pier({ from, toward, mats, length = 9 }: { from: THREE.Vector3; toward: THREE.Vector3; mats: Mats; length?: number }) {
  const geo = useMemo(() => pier(length), [length]);
  const dir = toward.clone().sub(from).normalize();
  return <mesh geometry={geo} material={mats.painted} position={[from.x, -0.45, from.z]} rotation-y={Math.atan2(dir.x, dir.z)} castShadow receiveShadow />;
}

// ─────────────────────── Landmarks, lamps, fields ───────────────────────

/** Each island's signature landmark. */
function Landmark({ town, at, mats }: { town: string; at: THREE.Vector3; mats: Mats }) {
  const lava = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff7a2a', emissive: '#ff5a10', emissiveIntensity: 2.4, roughness: 0.5 }), []);
  const float = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (float.current) { const t = clock.elapsedTime; float.current.position.y = 22 + Math.sin(t * 0.5) * 1.6; float.current.rotation.y = t * 0.08; }
  });
  const yaw = Math.atan2(-at.x, -at.z);
  const model =
    town === 'java' ? mountain() : town === 'cpp' ? volcano() : town === 'c' ? quarry() : town === 'css' ? pond() : town === 'html' ? beachHuts() : null;
  if (town === 'python') {
    return <mesh geometry={fluffyTree(false)} material={mats.painted} position={at} scale={7.5} castShadow receiveShadow />;
  }
  if (town === 'js') {
    return (
      <group position={[at.x, 0, at.z]} scale={1.6}>
        <mesh position={[0, 0.3, 0]} receiveShadow><cylinderGeometry args={[3, 3.3, 0.6, 16]} /><meshStandardMaterial color="#a69c90" /></mesh>
        <group ref={float}><mesh geometry={balloon().body} material={mats.painted} castShadow /></group>
      </group>
    );
  }
  if (!model) return null;
  return (
    <group position={at} rotation-y={yaw} scale={1.6}>
      <mesh geometry={model.body} material={mats.painted} castShadow receiveShadow />
      <mesh geometry={model.glass} material={town === 'cpp' ? lava : mats.glassOn} />
      {town === 'cpp' && <><Smoke at={[0, 11, 0]} scale={4} /><pointLight position={[0, 13, 0]} color="#ff7a2a" intensity={60} distance={40} /></>}
    </group>
  );
}

/** Street lamps along every street and the pier road, on the kerb, their arms reaching over the road. */
function Lamps({ placed, mats }: { placed: PlacedTown; mats: Mats }) {
  const body = useMemo(() => lampPost(), []);
  const matrices = useMemo(() => {
    const out: THREE.Matrix4[] = [], up = new THREE.Vector3(0, 1, 0), size = new THREE.Vector3(1.8, 1.8, 1.8);
    const put = (p: THREE.Vector3, toward: THREE.Vector3) => {
      const v = toward.clone().sub(p);
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(p.x, ROAD_Y, p.z), new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(-v.z, v.x)), size));
    };
    for (const d of placed.districts) {
      const across = new THREE.Vector3(-d.dir.z, 0, d.dir.x);
      const on = (along: number, lateral: number) => placed.center.clone().addScaledVector(d.dir, along).addScaledVector(across, lateral);
      for (const h of d.houses) if (h.side && h.along + d.lot / 2 < d.houses[d.houses.length - 1].along - 4) put(on(h.along + d.lot / 2, h.side * (ROAD_W / 2 + 0.4)), on(h.along + d.lot / 2, 0));
      for (const s of [-1, 1]) put(on(STREET_START - 8, s * (ROAD_W / 2 + 0.4)), on(STREET_START - 8, 0));
    }
    const pier = dockOf(placed.isle).pierStart, dir = pier.clone().sub(placed.center).setY(0), len = dir.length();
    dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    for (let a = SQUARE_R + 6, k = 0; a < len - 8; a += 16, k++) {
      const c = placed.center.clone().addScaledVector(dir, a);
      put(c.clone().addScaledVector(side, (k % 2 ? 1 : -1) * (ROAD_W / 2 + 0.4)), c);
    }
    return out;
  }, [placed]);
  return (
    <>
      <Scatter geo={body.body} material={mats.painted} matrices={matrices} />
      <Scatter geo={body.glass} material={mats.glassOn} matrices={matrices} />
    </>
  );
}

/** Front gardens: a stone path from the street to every door, and picket fences along the pavement. */
function Gardens({ placed, mats }: { placed: PlacedTown; mats: Mats }) {
  const fence = useMemo(() => picketFence(), []);
  const slab = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const { fences, walks } = useMemo(() => {
    const fences: THREE.Matrix4[] = [], walks: THREE.Matrix4[] = [], up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    const len = SETBACK - HOUSE_D / 2 - ROAD_W / 2;
    for (const d of placed.districts) {
      const across = new THREE.Vector3(-d.dir.z, 0, d.dir.x);
      for (const h of d.houses) {
        if (!h.side) continue;
        const q = new THREE.Quaternion().setFromAxisAngle(up, h.yaw);
        const mid = h.pos.clone().addScaledVector(h.front, HOUSE_D / 2 + len / 2).setY(ROAD_Y + 0.02);
        walks.push(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1.4, 0.05, len)));
        for (const o of [-3.85, -1.85, 1.85, 3.85]) {
          if (Math.abs(o) + 1 > d.lot / 2 + 0.15) continue;
          const p = placed.center.clone().addScaledVector(d.dir, h.along + o).addScaledVector(across, h.side * (ROAD_W / 2 + 1.0)).setY(ROAD_Y - 0.05);
          fences.push(new THREE.Matrix4().compose(p, q, one));
        }
      }
    }
    return { fences, walks };
  }, [placed]);
  return (
    <>
      <Scatter geo={fence.body} material={mats.painted} matrices={fences} />
      <Scatter geo={slab} material={mats.plaza} matrices={walks} shadows={false} />
    </>
  );
}

function Fields({ placed, mats }: { placed: PlacedTown; mats: Mats }) {
  const spots = useMemo(() => fieldSpots(placed), [placed]);
  return <>{spots.map((s, i) => <mesh key={i} geometry={cropField(i).body} material={mats.painted} position={s.pos} rotation-y={s.yaw} scale={S} castShadow receiveShadow />)}</>;
}

/** The harbour lighthouse, whose beam sweeps across the sea. */
function Lighthouse({ mats }: { mats: Mats }) {
  const beam = useRef<THREE.Group>(null);
  const lh = useMemo(() => lighthouse(), []);
  useFrame((_, dt) => { if (beam.current) beam.current.rotation.y += dt * 0.6; });
  return (
    <group position={HUB_LIGHTHOUSE} scale={1.7}>
      <mesh geometry={lh.body} material={mats.painted} castShadow receiveShadow />
      <mesh geometry={lh.glass} material={mats.glassOn} />
      <group ref={beam} position={[0, 11.3, 0]}>
        <mesh position={[0, 0, 22]} rotation-x={-Math.PI / 2}>
          <coneGeometry args={[5, 44, 24, 1, true]} />
          <meshBasicMaterial color="#fff1c2" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    </group>
  );
}

/** Piers from the harbour out towards every island. */
function HarbourPiers({ towns, mats }: { towns: PlacedTown[]; mats: Mats }) {
  return <>{towns.map(t => {
    const dir = t.center.clone().normalize();
    const start = dir.clone().multiplyScalar(HUB_R - 1).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(4));
    return <Pier key={t.town.id} from={start} toward={start.clone().add(dir)} mats={mats} />;
  })}</>;
}

// ─────────────────────── Towns (one island each) ───────────────────────

function Town({ placed, mats, focus, selected, accent, onHouse, onTown, onCivic }: {
  placed: PlacedTown; mats: Mats; focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown']; onCivic: (kind: CivicKind) => void;
}) {
  const { town, center } = placed;
  const zoomedIn = (focus.kind === 'town' && focus.townId === town.id) || (focus.kind === 'district' && town.districts.some(d => d.roadmapId === focus.roadmapId));
  const wellGeo = useMemo(() => well(), []);
  const millPos = useMemo(() => millSpot(placed), [placed]);
  const pierStart = useMemo(() => dockOf(placed.isle).pierStart, [placed.isle]);
  return (
    <group>
      {/* Cobbled town square with a well and the town banner */}
      <mesh position={[center.x, ROAD_Y + 0.015, center.z]} rotation-x={-Math.PI / 2} receiveShadow material={mats.plaza}><circleGeometry args={[SQUARE_R, 48]} /></mesh>
      <mesh position={[center.x, ROAD_Y + 0.02, center.z]} rotation-x={-Math.PI / 2}><ringGeometry args={[SQUARE_R - 0.5, SQUARE_R + 0.3, 48]} /><meshStandardMaterial color="#a69c90" /></mesh>
      <group position={[center.x, ROAD_Y, center.z]} scale={2}>
        <mesh geometry={wellGeo} material={mats.painted} castShadow receiveShadow />
        <mesh position={[-2.6, 1.8, -1.6]} castShadow><cylinderGeometry args={[0.07, 0.09, 3.6, 8]} /><meshStandardMaterial color="#5a3820" /></mesh>
        <mesh position={[-2.1, 3.1, -1.6]} castShadow><boxGeometry args={[1.0, 0.65, 0.04]} /><meshStandardMaterial color={town.color} roughness={0.7} /></mesh>
      </group>
      <Windmill position={millPos} rotation={yawTo(millPos, center)} mats={mats} />
      <Landmark town={town.id} at={landmarkSpot(placed)} mats={mats} />
      <Lamps placed={placed} mats={mats} />
      <Gardens placed={placed} mats={mats} />
      <Fields placed={placed} mats={mats} />
      <Pier from={pierStart} toward={new THREE.Vector3(0, 0, 0)} mats={mats} length={PIER_LEN} />
      <Road from={center} to={pierStart} material={mats.road} />
      {placed.civic.map(c => (
        <CivicBuilding key={c.kind} civic={c} roof={town.color} mats={mats} showLabel={zoomedIn} onClick={() => onCivic(c.kind)} />
      ))}
      {(zoomedIn || focus.kind === 'world' || focus.kind === 'dock') && <Label position={[center.x, 10, center.z]} distanceFactor={zoomedIn ? 16 * W : undefined} zMax={40} interactive>
        <button onClick={() => onTown(town)} className={`sway flex items-center gap-2 whitespace-nowrap rounded-xl border-2 px-3 py-1.5 shadow-[3px_4px_0_rgba(0,0,0,0.55)] ${town.active ? 'border-[#140b05]' : 'border-[#3b2614]'}`}
          style={{ fontFamily: 'var(--font-game)', background: town.active ? town.color : 'linear-gradient(#f6e8c8,#e2c48f)', color: '#2a1a0c' }}>
          <span className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#2a1a0c] text-[11px]" style={{ background: town.active ? '#fff3dc' : town.color }}>{town.glyph}</span>
          <span className="text-base">{town.name}</span>
        </button>
      </Label>}

      {placed.districts.map(pd => (
        <group key={pd.district.roadmapId}>
          <Road from={pd.start} to={pd.end} material={mats.road} />
          {placed.districts.length > 1 && zoomedIn && (
            <Label position={[pd.center.x, 3.2, pd.center.z]} distanceFactor={9 * S} zMax={20}>
              <span className="ribbon whitespace-nowrap text-sm">{pd.district.levelName} Street</span>
            </Label>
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

// ─────────────────────── Camera and sun ───────────────────────

/** Camera distance that frames every island on a 4:3 landscape screen. */
const WORLD_DIST = 400 * W;

/** Glides the camera to whatever is in focus, then hands control back to the player. */
function CameraRig({ goal }: { goal: { target: THREE.Vector3; offset: THREE.Vector3; key: string } }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: OrbitControlsImpl | null };
  const flying = useRef(true);
  useEffect(() => { flying.current = true; }, [goal.key]);
  // Back from sea without landing ("Go back home", or cancelling the walk to the ship): the hero is
  // on the home pier again, so fly the view back to them instead of leaving it out over the sea.
  useEffect(() => useVoyage.subscribe((s, was) => { if (s.phase === 'idle' && was.phase !== 'idle') flying.current = true; }), []);
  const nudge = useMemo(() => new THREE.Vector3(), []), to = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ size }, dt) => {
    if (!controls) return;
    // Keep the view over the archipelago: sliding past the outer islands drags the camera back
    // (at sea, only past the edge of the sea, so the camera can follow the ship all the way out).
    const t = controls.target, r = Math.hypot(t.x, t.z), bound = useVoyage.getState().phase === 'idle' ? MAP_BOUND : SEA_BOUND;
    // (Not while gliding somewhere: the glide brings it back smoothly, where this would jump.)
    if (r > bound && !flying.current) {
      const k = bound / r;
      nudge.set(t.x * k - t.x, 0, t.z * k - t.z);
      t.add(nudge); camera.position.add(nudge);
    }
    // How far out the whole archipelago needs to be to just fit the screen. Narrow screens need
    // more distance; the zoom-out limit sits only a little beyond that so the islands never
    // shrink into a vast empty sea.
    // Needs to fit both across (narrow screens) and top to bottom (wide screens).
    const fit = THREE.MathUtils.clamp(Math.max(0.483 / (0.364 * (size.width / size.height)), 1.08), 1.08, 1.6);
    controls.maxDistance = WORLD_DIST * fit * 1.12;
    if (!flying.current) return;
    // Portrait phones see less to the sides: pull the camera back so the district still fits.
    const back = goal.key === 'world' ? fit : size.width < size.height ? (goal.key.startsWith('d:') ? 1.35 : 1.75) : 1;
    to.copy(goal.target).addScaledVector(goal.offset, back);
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
    window.addEventListener('bb-turn', stop);
    window.addEventListener('bb-turn-stop', stop);
    return () => { controls.removeEventListener('start', stop); window.removeEventListener('bb-turn', stop); window.removeEventListener('bb-turn-stop', stop); };
  }, [controls]);
  return null;
}

/**
 * Trackpads and mice both send "wheel" events but people expect opposite zoom directions:
 *   mouse wheel                       -> OrbitControls' usual zoom (unchanged)
 *   pinch on a trackpad (ctrlKey set) -> unchanged (pinch out = zoom in)
 *   two-finger swipe on a trackpad    -> fingers up zooms in, fingers down zooms out
 * For the swipe we flip the event's direction and hand it to OrbitControls, so zooming still
 * heads towards the pointer. Once a trackpad is seen, the rest of that gesture is treated
 * the same way, so a fast flick never flips direction halfway.
 */
function WheelPan() {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement, host = canvas.parentElement;
    if (!host) return;
    let lastPad = 0;
    const flipped = new WeakSet<Event>();
    const onWheel = (e: WheelEvent) => {
      if (flipped.has(e) || e.ctrlKey) return;
      const ay = Math.abs(e.deltaY);
      const looksLikeMouse = e.deltaMode !== 0 || (e.deltaX === 0 && ay >= 50 && (ay % 100 === 0 || ay % 120 === 0));
      const now = performance.now();
      if (looksLikeMouse && now - lastPad > 350) return; // a real mouse wheel
      lastPad = now;
      e.preventDefault();
      e.stopPropagation();
      if (Math.abs(e.deltaX) > ay) return; // sideways swipe: nothing to do
      const twin = new WheelEvent('wheel', {
        deltaY: -e.deltaY, deltaMode: e.deltaMode, clientX: e.clientX, clientY: e.clientY,
        screenX: e.screenX, screenY: e.screenY, bubbles: true, cancelable: true,
      });
      flipped.add(twin);
      canvas.dispatchEvent(twin);
    };
    host.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return () => host.removeEventListener('wheel', onWheel, { capture: true });
  }, [gl]);
  return null;
}

/** Turns the view 45° around whatever the camera is looking at when a turn button is pressed. */
function TurnRig() {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: OrbitControlsImpl | null };
  const left = useRef(0);
  const off = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const on = (e: Event) => { left.current += ((e as CustomEvent<number>).detail || 1) * (Math.PI / 4); };
    window.addEventListener('bb-turn', on);
    return () => window.removeEventListener('bb-turn', on);
  }, []);
  useFrame((_, dt) => {
    if (!controls || Math.abs(left.current) < 1e-4) return;
    const step = left.current * Math.min(1, dt * 6);
    left.current -= step;
    off.copy(camera.position).sub(controls.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP, step);
    camera.position.copy(controls.target).add(off);
    controls.update();
  });
  return null;
}

const SHADOW_MAP = 2048, SHADOW_HALF = 110;
/** How much ground one shadow-map pixel covers. */
const SHADOW_TEXEL = (SHADOW_HALF * 2) / SHADOW_MAP;

/**
 * The sun. Its shadow box follows what the camera is looking at, so shadows stay crisp near
 * the player's island without needing a huge (blurry) shadow map for the whole archipelago.
 */
function Sun({ dir, intensity, color }: { dir: [number, number, number]; intensity: number; color: string }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const { controls } = useThree() as unknown as { controls: OrbitControlsImpl | null };
  const offset = useMemo(() => new THREE.Vector3(...dir).normalize().multiplyScalar(140), [dir]);
  // The shadow camera's own sideways and upward axes (it looks from the sun down `offset`).
  const axes = useMemo(() => {
    const back = offset.clone().normalize();
    const right = new THREE.Vector3().crossVectors(THREE.Object3D.DEFAULT_UP, back);
    if (right.lengthSq() < 1e-6) right.set(1, 0, 0); // sun straight overhead
    right.normalize();
    return { right, up: new THREE.Vector3().crossVectors(back, right).normalize() };
  }, [offset]);
  const at = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    // Follow the view in whole shadow-map pixels only. Sliding the shadow box by fractions of a
    // pixel re-samples every edge each frame, which makes shadows shimmer while panning or sailing.
    at.set(0, 0, 0);
    if (controls) at.copy(controls.target);
    const r = at.dot(axes.right), u = at.dot(axes.up);
    at.addScaledVector(axes.right, Math.round(r / SHADOW_TEXEL) * SHADOW_TEXEL - r).addScaledVector(axes.up, Math.round(u / SHADOW_TEXEL) * SHADOW_TEXEL - u);
    l.position.copy(at).add(offset);
    l.target.position.copy(at);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight ref={light} intensity={intensity} color={color} castShadow
      shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]} shadow-camera-left={-SHADOW_HALF} shadow-camera-right={SHADOW_HALF} shadow-camera-top={SHADOW_HALF} shadow-camera-bottom={-SHADOW_HALF}
      shadow-camera-near={10} shadow-camera-far={400} shadow-bias={-0.0004} shadow-normalBias={0.04} />
  );
}

// ─────────────────────── Scene ───────────────────────

function timeOfDay(h: number): TimeOfDay {
  return h >= 20 || h < 6 ? 'night' : (h >= 17 || h < 8) ? 'golden' : 'day';
}

export default function VillageScene({ towns, focus, selected, onHouse, onTown, onWorkshop, onCivic, hero, className = '' }: VillageProps) {
  const placed = useMemo(() => layoutTowns(towns), [towns]);
  const labels = useMemo(() => createLabelTunnel(), []);
  // Weak devices (small school laptops, older phones) start without shadows and at 1x pixels.
  const lite = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    return mem <= 4 && (navigator.hardwareConcurrency ?? 8) <= 4;
  }, []);
  const [dpr, setDpr] = useState(() => (lite ? 1 : Math.min(1.5, typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1)));
  const [tod, setTod] = useState<TimeOfDay>('day');
  useEffect(() => { setTod(timeOfDay(new Date().getHours())); }, []);
  const accent = typeof window !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b8f03a' : '#b8f03a';

  const goal = useMemo(() => {
    if (focus.kind === 'town') {
      const t = placed.find(p => p.town.id === focus.townId);
      if (t) {
        const out = new THREE.Vector3(t.center.x, 0, t.center.z).normalize();
        return { target: t.center.clone(), offset: out.multiplyScalar(50 * W).add(new THREE.Vector3(0, 56 * W, 0)), key: `t:${t.town.id}` };
      }
    }
    if (focus.kind === 'dock') {
      const t = placed.find(p => p.town.id === focus.townId);
      if (t) {
        // Look from the water back at the island, with the pier and boat in front.
        const d = dockOf(t.isle);
        const target = d.pierEnd.clone().lerp(t.center, 0.12);
        return { target, offset: d.inward.clone().multiplyScalar(34 * 1.4).add(new THREE.Vector3(0, 36 * 1.4, 0)), key: `dock:${t.town.id}` };
      }
    }
    if (focus.kind === 'district') {
      for (const t of placed) {
        const d = t.districts.find(x => x.district.roadmapId === focus.roadmapId);
        if (d) {
          // Across the street from today's house, looking at it: the hero stands on its front path.
          const s = standSpot(d), side = new THREE.Vector3(-s.front.z, 0, s.front.x);
          return { target: s.pos.clone().addScaledVector(s.front, 3).setY(1.2), offset: s.front.clone().multiplyScalar(15).addScaledVector(side, 3).add(new THREE.Vector3(0, 9.5, 0)), key: `d:${focus.roadmapId}` };
        }
      }
    }
    // Aim a little towards the front island so it sits clear of the buttons along the bottom.
    return { target: new THREE.Vector3(0, 0, 34 * W), offset: new THREE.Vector3(0, 268 * W, 297 * W), key: 'world' };
  }, [focus, placed]);

  return (
    <div className={className || 'relative h-full w-full'} style={{ background: 'linear-gradient(#8fd3f2, #2aa5d6 45%, #1673a8)' }}>
      <Canvas shadows={lite ? false : 'soft'} dpr={dpr} camera={{ position: [0, 320 * W, 350 * W], fov: 40, near: 1, far: 9000 * W }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMappingExposure = 1.08; }}>
        {/* Frames dropping? Render fewer pixels. Smooth again? Sharpen back up. */}
        <PerformanceMonitor flipflops={3} onIncline={() => setDpr(d => Math.min(1.75, d + 0.25))}
          onDecline={() => setDpr(d => Math.max(0.75, d - 0.25))} onFallback={() => setDpr(0.75)} />
        <LabelTunnelProvider value={labels}>
          <Scene placed={placed} tod={tod} goal={goal} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} onWorkshop={onWorkshop} onCivic={onCivic ?? (() => {})} hero={hero} />
        </LabelTunnelProvider>
      </Canvas>
      <LabelLayer tunnel={labels} />
    </div>
  );
}

function Scene({ placed, tod, goal, focus, selected, accent, onHouse, onTown, onWorkshop, onCivic, hero }: {
  placed: PlacedTown[]; tod: TimeOfDay; goal: { target: THREE.Vector3; offset: THREE.Vector3; key: string };
  focus: VillageFocus; selected: VillageProps['selected']; accent: string;
  onHouse: VillageProps['onHouse']; onTown: VillageProps['onTown']; onWorkshop: () => void; onCivic: (kind: CivicKind) => void; hero?: VillageProps['hero'];
}) {
  const night = tod === 'night';
  const mats = useMaterials(night);
  const sky = SKY[tod];
  // Scenery only cares where towns are, not about progress: don't rebuild it on every task.
  const shapeKey = placed.map(t => `${t.town.id}:${t.districts.map(d => d.houses.length).join(',')}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scenery = useMemo(() => placed, [shapeKey]);
  const isles = useMemo(() => islandsOf(scenery), [scenery]);
  const townIsles = useMemo(() => scenery.map(t => t.isle), [scenery]);
  // The sea chart (compass and minimap) during a voyage reads where everything is from here.
  useEffect(() => {
    chart.marks = [
      ...scenery.map(t => ({ id: t.town.id, name: t.town.name, short: t.town.glyph, color: t.town.color, x: t.isle.x, z: t.isle.z, r: t.isle.r, kind: 'island' as const })),
      { id: 'hub', name: 'Harbour · Workshop', short: '⚓', color: '#f6e2b0', x: HUB_ISLE.x, z: HUB_ISLE.z, r: HUB_ISLE.r, kind: 'hub' },
      ...COVES.map(c => ({ id: c.id, name: c.name, short: '☠', color: '#2a2420', x: c.x, z: c.z, r: c.r, kind: 'cove' as const })),
    ];
  }, [scenery]);
  // Hills only rise where nothing is built.
  const hillFree = useMemo(() => scenery.map(t => [
    t.center, ...t.civic.map(c => c.pos), millSpot(t), landmarkSpot(t), ...fieldSpots(t).map(f => f.pos),
    ...t.districts.flatMap(d => [d.center, ...d.houses.map(h => h.pos), ...d.houses.map(h => h.pos.clone().addScaledVector(h.front, SETBACK))]),
  ]), [scenery]);
  // The hero lives on their street on the home island, on the front path of today's house.
  // Solid things on the hero's island: walking bumps into them instead of passing through.
  const heroBlocks = useMemo(() => {
    const t = placed.find(p => p.town.id === hero?.island);
    if (!t) return [];
    const mill = millSpot(t), mark = landmarkSpot(t);
    return [
      ...t.districts.flatMap(d => d.houses.map(h => ({ x: h.pos.x, z: h.pos.z, r: h.house.isBoss ? 4.6 : 3.4 }))),
      ...t.civic.map(c => ({ x: c.pos.x, z: c.pos.z, r: c.kind === 'hall' ? 6.5 : 5 })),
      { x: t.center.x, z: t.center.z, r: 2.2 }, { x: mill.x, z: mill.z, r: 3.8 }, { x: mark.x, z: mark.z, r: 10 },
      ...fieldSpots(t).map(f => ({ x: f.pos.x, z: f.pos.z, r: 9 })),
    ];
  }, [placed, hero?.island]);
  const heroBase = useMemo(() => {
    const d = homeDistrict(placed.find(p => p.town.id === hero?.island));
    if (!d) return undefined;
    const s = standSpot(d);
    return { x: s.pos.x, z: s.pos.z, faceX: s.front.x, faceZ: s.front.z };
  }, [placed, hero?.island]);
  // The way to the boat: out of the garden, along the street, across the square, down the pier road.
  const heroRoute = useMemo(() => {
    const t = placed.find(p => p.town.id === hero?.island), d = homeDistrict(t);
    if (!t || !d) return undefined;
    const s = standSpot(d), pier = dockOf(t.isle).pierStart;
    const edge = t.center.clone().add(pier.clone().sub(t.center).setY(0).normalize().multiplyScalar(SQUARE_R));
    return [s.pos, s.street, d.start, edge].map(p => ({ x: p.x, z: p.z }));
  }, [placed, hero?.island]);

  return (
    <>
      <fog attach="fog" args={[sky.fog, 650 * W, 2800 * W]} />
      <Sky tod={tod} />
      {night && <Stars />}
      <hemisphereLight args={[night ? '#5a6aa8' : '#d8ecff', night ? '#2a3020' : '#6f8f45', sky.hemi]} />
      <Sun dir={sky.sunDir} intensity={sky.sun} color={sky.sunColor} />
      <ambientLight intensity={night ? 0.15 : 0.25} />

      {scenery.map((t, i) => (
        <IslandLand key={t.town.id} isle={t.isle} biome={biomeOf(t.town.id)} seed={i * 97 + 5} avoid={hillFree[i]} />
      ))}
      <IslandLand isle={HUB_ISLE} biome={BIOMES.html} seed={3} avoid={HUB_FREE} />
      <Sea tod={tod} isles={isles} />
      <Boats mats={mats} towns={scenery} />
      <Nature towns={scenery} mats={mats} />
      <Clouds tod={tod} />
      <Workshop mats={mats} onClick={onWorkshop} showLabel={focus.kind === 'world'} />
      <Lighthouse mats={mats} />
      <HarbourPiers towns={scenery} mats={mats} />
      {placed.map(t => (
        <Town key={t.town.id} placed={t} mats={mats} focus={focus} selected={selected} accent={accent} onHouse={onHouse} onTown={onTown} onCivic={onCivic} />
      ))}

      {/* Map-style controls: drag with one finger / left mouse to slide around the map,
          two fingers / right mouse to turn, pinch or scroll to zoom towards the pointer. */}
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={8} maxDistance={WORLD_DIST * 1.15} minPolarAngle={0.25} maxPolarAngle={1.25}
        enablePan panSpeed={1.1} screenSpacePanning={false} zoomToCursor
        mouseButtons={{ LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }}
        touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }} />
      <CameraRig goal={goal} />
      <TurnRig />
      {hero && <Adventure isles={townIsles} home={hero.island} name={hero.name} color={hero.color} painted={mats.painted} onBoat={hero.onBoat} base={heroBase} blocks={heroBlocks} route={heroRoute} />}
      <WheelPan />
    </>
  );
}
