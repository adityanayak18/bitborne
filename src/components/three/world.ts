/**
 * Shared geography of the archipelago: sizes, each island's own coastline, where its dock is,
 * and where the pirates hide. Used by the scenery, the sea shader, the hero and the boats, so
 * a beach drawn on screen is exactly where a boat bumps into it.
 */
import * as THREE from 'three';

/** World scale: the map (islands, sea, gaps) is this many times its original size. Houses, trees and people are not. */
export const W = 3;
export const ISLE_R = 42 * W;      // average grass radius of a language island
export const RING_R = 150 * W;     // island centres sit on this ring around the harbour
export const HUB_R = 24 * W;       // the central harbour island (the Workshop and the lighthouse)
export const BEACH = 4.6;          // how far the sand slope reaches before meeting the water
/** How far the map can be slid around while on land (just past the outer islands). */
export const MAP_BOUND = RING_R + ISLE_R + 55 * W;
/**
 * How far out a ship can sail: well beyond the pirate coves (which reach ~690 m), so there is
 * always open water around every island and cove to run from pirates, never an edge to get stuck on.
 */
export const SEA_BOUND = MAP_BOUND + 120 * W;
export const COAST_TERMS = 5;      // harmonics per coastline
/** How far each island's pier reaches out over the water (long enough to moor a real sailing ship). */
export const PIER_LEN = 14;

/**
 * A coastline: radius(angle) = R * factor(angle). A few seeded harmonics give each island its
 * own outline, with headlands and bays. The factor never drops below ~0.95, so towns, fields and
 * landmarks (which sit within 0.9 R) always stay on dry land; headlands reach out to ~1.3 R.
 */
export interface Coast { a: number[]; p: number[]; lobe: number; floor: number }

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hashId = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17);

export function coastFor(seed: number, wild = 1): Coast {
  const r = seeded(seed);
  const a: number[] = [], p: number[] = [];
  for (let k = 1; k <= COAST_TERMS; k++) { a.push((0.4 + r()) / k); p.push(r() * Math.PI * 2); }
  return { a, p, lobe: (0.15 + r() * 0.07) * wild, floor: 0.95 };
}

export function coastFactor(c: Coast, ang: number) {
  let s = 0, tot = 0;
  for (let i = 0; i < c.a.length; i++) { s += c.a[i] * Math.cos((i + 1) * ang + c.p[i]); tot += c.a[i]; }
  const h = Math.min(1, Math.max(0, (s / tot) / 0.65 * 0.5 + 0.5)); // 0..1, using the usual range of the sum
  return c.floor + c.lobe * h * h * 1.6; // mostly gentle coast, a few bold headlands
}

export interface Isle { id: string; x: number; z: number; r: number; coast: Coast }

/** Radius of the grass edge in a direction. */
export const shoreAt = (isle: Isle, ang: number) => isle.r * coastFactor(isle.coast, ang);
/** Signed distance (roughly) from a point to an island's waterline: negative = on land/beach. */
export function shoreDist(isle: Isle, x: number, z: number) {
  const dx = x - isle.x, dz = z - isle.z;
  return Math.hypot(dx, dz) - (shoreAt(isle, Math.atan2(dz, dx)) + BEACH);
}

/**
 * Every language island's dock: a pier on the harbour-facing side, its end out in the water,
 * and the berth beside it where the player's boat waits.
 */
export function dockOf(isle: Isle) {
  const c = new THREE.Vector3(isle.x, 0, isle.z);
  const inward = c.clone().multiplyScalar(-1).normalize();
  const side = new THREE.Vector3(-inward.z, 0, inward.x);
  const ang = Math.atan2(inward.z, inward.x);
  const edge = shoreAt(isle, ang);
  const pierStart = c.clone().add(inward.clone().multiplyScalar(edge - 1)).add(side.clone().multiplyScalar(5));
  const pierEnd = pierStart.clone().add(inward.clone().multiplyScalar(PIER_LEN - 0.5));
  const berth = pierEnd.clone().add(side.clone().multiplyScalar(4.3)).add(inward.clone().multiplyScalar(-1));
  return { pierStart, pierEnd, berth, heading: Math.atan2(-inward.z, inward.x), inward, edge };
}

/** Pirate hideouts: rocky coves out in the open sea, in the gaps between islands. */
export function covesFor(count: number) {
  const out: { x: number; z: number; r: number; name: string }[] = [];
  const names = ['Skull Rock', 'Rattlebone Cove', 'Blackfin Reef', 'Kraken’s Jaw', 'Cutlass Key', 'Barnacle Bay', 'Grimtide Isle'];
  // One hideout in every gap between the islands, each a proper rocky island of its own.
  for (let i = 0; i < count; i++) {
    const a = Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / count;
    out.push({ x: Math.cos(a) * (RING_R + 52 * W), z: Math.sin(a) * (RING_R + 52 * W), r: 55, name: names[i % names.length] });
  }
  return out;
}

/** The harbour hub's own (gentler) coastline. */
export const HUB_ISLE: Isle = { id: 'hub', x: 0, z: 0, r: HUB_R, coast: coastFor(77, 0.55) };
/** The pirates' rocky hideouts, one between each pair of the 7 language islands. */
export const COVES = covesFor(7).map((c, i): Isle & { name: string } => ({ ...c, id: `cove${i}`, coast: coastFor(900 + i, 1.4) }));
