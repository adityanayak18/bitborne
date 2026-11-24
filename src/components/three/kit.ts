/**
 * Village building kit: detailed low-poly props built from primitives in code.
 *
 * Each building is made of dozens of small parts (stones, beams, shingles, frames,
 * shutters, flower boxes, barrels…). The parts are painted with vertex colours and merged
 * into ONE geometry, so a richly detailed house is still a single draw call. Geometries are
 * cached by their look and shared between every house that looks the same.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Vec3 = [number, number, number];
const tmp = new THREE.Color();

export function rng(seed: number) {
  let h = seed >>> 0 || 1;
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

/** Collects painted, placed parts and merges them into one geometry. */
class Builder {
  private parts: THREE.BufferGeometry[] = [];
  add(geo: THREE.BufferGeometry, color: string, p: Vec3 = [0, 0, 0], r: Vec3 = [0, 0, 0], s: Vec3 = [1, 1, 1]) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
    tmp.set(color);
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.parts.push(g);
    geo.dispose();
    return this;
  }
  build(): THREE.BufferGeometry {
    const g = this.parts.length ? mergeGeometries(this.parts, false)! : new THREE.BufferGeometry();
    this.parts.forEach(p => p.dispose());
    g.computeBoundingSphere();   // normals were carried over from each part, so curved parts stay smooth
    return g;
  }
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, seg = 10) => new THREE.CylinderGeometry(rt, rb, h, seg);
const cone = (r: number, h: number, seg = 8) => new THREE.ConeGeometry(r, h, seg);
const ball = (r: number, detail = 1) => new THREE.IcosahedronGeometry(r, detail);
function tri(w: number, h: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Darken or lighten a hex colour. */
export function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return `#${c.getHexString()}`;
}

const WOOD = '#5e3b1f', WOOD_L = '#8b5a2b', STONE = '#a69c90', STONE_D = '#8a8176', STONE_L = '#bdb4a8';
const PLASTER = ['#f2e4c6', '#ead6b0', '#efe0cf'];

export interface Building { body: THREE.BufferGeometry; glass: THREE.BufferGeometry }
const cache = new Map<string, Building>();

// ─────────────────────── Cottage ───────────────────────

export interface CottageOpts { roof: string; locked: boolean; variant: number; w?: number; d?: number; h?: number; props?: boolean }

/** A timber-framed cottage: stone foundation, gabled shingle roof, windows with shutters, door, chimney and props. Front faces +z. */
export function cottage(o: CottageOpts): Building {
  const W = o.w ?? 1.5, D = o.d ?? 1.3, H = o.h ?? 1.0;
  const key = `cot|${o.roof}|${o.locked}|${o.variant}|${W}|${D}|${H}|${o.props ?? true}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const r = rng(o.variant * 7919 + 13);
  const b = new Builder(), glass = new Builder();
  const roof = o.locked ? '#6a5c50' : o.roof;
  const roofD = shade(roof, -0.1), roofL = shade(roof, 0.06);
  const wall = o.locked ? '#9a8d80' : PLASTER[o.variant % PLASTER.length];
  const base = 0.22, top = base + H;

  // Foundation slab and chunky stones around it.
  b.add(box(W + 0.18, base, D + 0.18), STONE, [0, base / 2, 0]);
  for (let i = 0; i < 14; i++) {
    const side = i % 4, t = r() - 0.5, sz = 0.16 + r() * 0.1;
    const x = side < 2 ? t * W : (side === 2 ? -1 : 1) * (W / 2 + 0.09);
    const z = side < 2 ? (side === 0 ? 1 : -1) * (D / 2 + 0.09) : t * D;
    b.add(box(sz, 0.14 + r() * 0.08, sz * (0.8 + r() * 0.4)), [STONE_D, STONE_L, STONE][i % 3], [x, 0.09, z], [0, r() * 0.6, 0]);
  }

  // Walls and timber frame.
  b.add(box(W, H, D), wall, [0, base + H / 2, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(box(0.11, H, 0.11), WOOD, [sx * W / 2, base + H / 2, sz * D / 2]);
  for (const y of [base + 0.05, top - 0.05]) {
    for (const sz of [-1, 1]) b.add(box(W + 0.06, 0.08, 0.06), WOOD, [0, y, sz * (D / 2 + 0.02)]);
    for (const sx of [-1, 1]) b.add(box(0.06, 0.08, D + 0.06), WOOD, [sx * (W / 2 + 0.02), y, 0]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(box(0.06, H * 0.95, 0.06), WOOD, [sx * (W / 2 + 0.02), base + H / 2, sz * D * 0.22], [sz * 0.55, 0, 0]);

  // Gabled roof: two panels, four shingle rows each, a ridge beam and gable ends.
  const a = 0.62, over = 0.2, half = D / 2 + over;
  const L = half / Math.cos(a), rise = half * Math.tan(a);
  for (const side of [1, -1]) {
    const ny = Math.cos(a), nz = side * Math.sin(a);
    b.add(box(W + 0.4, 0.07, L), roofD, [0, top + rise / 2, side * half / 2], [side * a, 0, 0]);
    for (let k = 0; k < 4; k++) {
      const s = (k + 0.55) * (L / 4);
      const z = side * s * Math.cos(a), y = top + rise - s * Math.sin(a);
      b.add(box(W + 0.42 - (k % 2) * 0.04, 0.06, L / 4 + 0.05), k % 2 ? roof : roofL, [0, y + ny * 0.06, z + nz * 0.06], [side * a, 0, 0]);
    }
  }
  b.add(box(W + 0.46, 0.11, 0.14), WOOD, [0, top + rise + 0.06, 0]);
  for (const sx of [-1, 1]) {
    b.add(tri(D, D / 2 * Math.tan(a), 0.05), wall, [sx * (W / 2 - 0.02), top, 0], [0, Math.PI / 2, 0]);
    b.add(box(0.07, 0.07, D + 0.1), WOOD, [sx * (W / 2 + 0.01), top + 0.02, 0]);
  }

  // Chimney with a cap.
  const cx = (o.variant % 2 ? 1 : -1) * (W / 2 - 0.32);
  b.add(box(0.28, 0.75, 0.28), STONE_D, [cx, top + rise * 0.65, -0.18]);
  b.add(box(0.36, 0.08, 0.36), STONE_L, [cx, top + rise * 0.65 + 0.4, -0.18]);

  // Door: frame, planks, knob, a stone step.
  const fz = D / 2;
  b.add(box(0.46, 0.68, 0.05), WOOD, [0, base + 0.34, fz + 0.02]);
  b.add(box(0.36, 0.6, 0.06), o.locked ? '#6d5a48' : WOOD_L, [0, base + 0.3, fz + 0.03]);
  for (const x of [-0.09, 0.09]) b.add(box(0.015, 0.58, 0.07), WOOD, [x, base + 0.3, fz + 0.035]);
  b.add(ball(0.03, 0), '#f5b32f', [0.12, base + 0.3, fz + 0.08]);
  b.add(box(0.62, 0.1, 0.3), STONE_L, [0, 0.05, fz + 0.22]);

  // Front windows: glass, frame, cross bars, shutters, flower box with flowers.
  const shutter = o.locked ? '#6d5a48' : shade(roof, -0.18);
  for (const sx of [-1, 1]) {
    const x = sx * W * 0.3, y = base + H * 0.56;
    glass.add(box(0.27, 0.27, 0.04), '#ffffff', [x, y, fz + 0.012]);
    b.add(box(0.35, 0.05, 0.05), WOOD, [x, y + 0.16, fz + 0.03]);
    b.add(box(0.35, 0.05, 0.05), WOOD, [x, y - 0.16, fz + 0.03]);
    b.add(box(0.05, 0.35, 0.05), WOOD, [x - 0.16, y, fz + 0.03]);
    b.add(box(0.05, 0.35, 0.05), WOOD, [x + 0.16, y, fz + 0.03]);
    b.add(box(0.025, 0.27, 0.05), WOOD, [x, y, fz + 0.035]);
    b.add(box(0.27, 0.025, 0.05), WOOD, [x, y, fz + 0.035]);
    b.add(box(0.12, 0.34, 0.04), shutter, [x - 0.25, y, fz + 0.03], [0, 0.35, 0]);
    b.add(box(0.12, 0.34, 0.04), shutter, [x + 0.25, y, fz + 0.03], [0, -0.35, 0]);
    if (o.locked) {
      b.add(box(0.42, 0.06, 0.04), '#7a5a3a', [x, y, fz + 0.07], [0, 0, 0.5]);
      b.add(box(0.42, 0.06, 0.04), '#7a5a3a', [x, y, fz + 0.07], [0, 0, -0.5]);
    } else {
      b.add(box(0.36, 0.08, 0.11), WOOD_L, [x, y - 0.22, fz + 0.07]);
      for (let k = 0; k < 4; k++) b.add(ball(0.05, 0), ['#ff5fa8', '#ffd23f', '#ff4d2e', '#ffffff'][(k + o.variant) % 4], [x - 0.12 + k * 0.08, y - 0.15, fz + 0.08]);
      for (let k = 0; k < 3; k++) b.add(ball(0.045, 0), '#4f9a33', [x - 0.08 + k * 0.08, y - 0.17, fz + 0.06]);
    }
  }
  // Side windows.
  for (const sx of [-1, 1]) {
    glass.add(box(0.04, 0.24, 0.24), '#ffffff', [sx * (W / 2 + 0.012), base + H * 0.56, -0.1]);
    b.add(box(0.05, 0.32, 0.32), WOOD, [sx * (W / 2 + 0.005), base + H * 0.56, -0.1]);
  }
  if (o.locked) {
    b.add(box(0.5, 0.07, 0.05), '#7a5a3a', [0, base + 0.32, fz + 0.08], [0, 0, 0.6]);
    b.add(box(0.5, 0.07, 0.05), '#7a5a3a', [0, base + 0.32, fz + 0.08], [0, 0, -0.6]);
  }

  // Props: a barrel, a crate, a lantern post by the door.
  if (o.props ?? true) {
    const bx = (o.variant % 2 ? -1 : 1) * (W / 2 + 0.28);
    b.add(cyl(0.17, 0.17, 0.42, 10), WOOD_L, [bx, 0.21, fz - 0.15]);
    b.add(cyl(0.18, 0.18, 0.04, 10), '#3f2f22', [bx, 0.33, fz - 0.15]);
    b.add(cyl(0.18, 0.18, 0.04, 10), '#3f2f22', [bx, 0.09, fz - 0.15]);
    b.add(box(0.3, 0.28, 0.3), '#b58650', [-bx, 0.14, 0.2], [0, r(), 0]);
    b.add(box(0.32, 0.03, 0.03), WOOD, [-bx, 0.28, 0.2], [0, 0.4, 0]);
    b.add(cyl(0.025, 0.03, 0.95, 6), '#2e2418', [W * 0.36, 0.475, fz + 0.42]);
    b.add(box(0.16, 0.03, 0.16), '#2e2418', [W * 0.36, 1.0, fz + 0.42]);
    glass.add(box(0.12, 0.14, 0.12), '#ffffff', [W * 0.36, 0.91, fz + 0.42]);
  }

  const built = { body: b.build(), glass: glass.build() };
  cache.set(key, built);
  return built;
}

// ─────────────────────── Boss tower ───────────────────────

/** A round stone tower with bands, buttress stones, battlements, arrow slits, a shingled cone and stairs. */
export function tower(o: { roof: string; locked: boolean }): Building {
  const key = `tow|${o.roof}|${o.locked}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = rng(77);
  const b = new Builder(), glass = new Builder();
  const stone = o.locked ? '#8d8479' : STONE_L, band = o.locked ? '#766e65' : STONE;

  b.add(cyl(1.25, 1.35, 0.5, 14), STONE_D, [0, 0.25, 0]);
  b.add(cyl(0.95, 1.05, 3.0, 14), stone, [0, 2.0, 0]);
  for (const y of [1.1, 2.2, 3.2]) b.add(cyl(1.04, 1.04, 0.12, 14), band, [0, y, 0]);
  for (let i = 0; i < 22; i++) {
    const ang = r() * Math.PI * 2, y = 0.7 + r() * 2.7;
    b.add(box(0.26, 0.16, 0.12), [STONE, STONE_D, STONE_L][i % 3], [Math.cos(ang) * 1.0, y, Math.sin(ang) * 1.0], [0, -ang + Math.PI / 2, 0]);
  }
  b.add(cyl(1.18, 1.1, 0.25, 14), band, [0, 3.6, 0]);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    b.add(box(0.32, 0.38, 0.26), stone, [Math.cos(ang) * 1.05, 3.9, Math.sin(ang) * 1.05], [0, -ang, 0]);
  }
  b.add(cone(1.25, 1.9, 12), o.roof, [0, 4.85, 0]);
  b.add(cyl(1.0, 1.15, 0.12, 12), shade(o.roof, -0.12), [0, 4.2, 0]);
  b.add(cyl(0.62, 0.72, 0.1, 12), shade(o.roof, -0.12), [0, 4.85, 0]);
  b.add(cyl(0.03, 0.03, 1.1, 5), '#3b2614', [0, 6.2, 0]);
  b.add(box(0.55, 0.32, 0.02), o.locked ? '#ff4d2e' : '#b8f03a', [0.29, 6.55, 0]);
  // Door with arch and stairs.
  b.add(box(0.56, 0.9, 0.1), '#3b2614', [0, 0.95, 1.0]);
  b.add(cyl(0.28, 0.28, 0.1, 10, ), '#3b2614', [0, 1.4, 1.0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) b.add(box(0.8 - k * 0.1, 0.12, 0.32), STONE_L, [0, 0.06 + k * 0.12, 1.35 - k * 0.12]);
  // Arrow slits (glow when lit).
  for (const ang of [0.6, 2.2, 3.8, 5.2]) glass.add(box(0.09, 0.4, 0.06), '#ffffff', [Math.sin(ang) * 1.0, 2.7, Math.cos(ang) * 1.0], [0, ang, 0]);

  const built = { body: b.build(), glass: glass.build() };
  cache.set(key, built);
  return built;
}

// ─────────────────────── Town furniture ───────────────────────

/** A stone well with a little shingled roof and a bucket. */
export function well(): THREE.BufferGeometry {
  const hit = cache.get('well');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(cyl(0.75, 0.8, 0.6, 14), STONE, [0, 0.3, 0]);
  b.add(cyl(0.6, 0.6, 0.05, 14), '#3d9bc0', [0, 0.52, 0]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.add(box(0.3, 0.12, 0.18), i % 2 ? STONE_L : STONE_D, [Math.cos(a) * 0.72, 0.62, Math.sin(a) * 0.72], [0, -a, 0]); }
  for (const s of [-1, 1]) b.add(box(0.08, 1.2, 0.08), WOOD, [s * 0.62, 1.1, 0]);
  b.add(cyl(0.04, 0.04, 1.3, 6), WOOD_L, [0, 1.45, 0], [0, 0, Math.PI / 2]);
  b.add(tri(1.0, 0.45, 1.6), '#c0582f', [0, 1.7, 0], [0, Math.PI / 2, 0]);
  b.add(cyl(0.12, 0.1, 0.18, 8), WOOD_L, [0.1, 1.05, 0]);
  const g = b.build();
  cache.set('well', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A windmill body (the sails are a separate, spinning object). */
export function windmill(): THREE.BufferGeometry {
  const hit = cache.get('mill');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(cyl(1.1, 1.25, 0.4, 10), STONE_D, [0, 0.2, 0]);
  b.add(cyl(0.7, 1.05, 3.6, 10), '#e9d6b2', [0, 2.2, 0]);
  for (const y of [1.2, 2.4, 3.5]) b.add(cyl(0.72 + (3.9 - y) * 0.09, 0.72 + (3.9 - y) * 0.09, 0.08, 10), WOOD, [0, y, 0]);
  b.add(cone(0.95, 1.3, 10), '#c0582f', [0, 4.6, 0]);
  b.add(box(0.4, 0.7, 0.1), WOOD, [0, 0.55, 1.0]);
  b.add(box(0.3, 0.3, 0.1), WOOD, [0, 2.6, 0.83]);
  const g = b.build();
  cache.set('mill', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

export function millSails(): THREE.BufferGeometry {
  const hit = cache.get('sails');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(cyl(0.12, 0.12, 0.3, 8), WOOD, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    b.add(box(0.07, 2.1, 0.05), WOOD, [Math.sin(a) * 1.05, Math.cos(a) * 1.05, 0.1], [0, 0, -a]);
    b.add(box(0.42, 1.6, 0.02), '#f6efe3', [Math.sin(a) * 1.15 + Math.cos(a) * 0.24, Math.cos(a) * 1.15 - Math.sin(a) * 0.24, 0.12], [0, 0, -a]);
  }
  const g = b.build();
  cache.set('sails', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A small sailing boat. Bow points to +x. */
export function boat(sail: string): THREE.BufferGeometry {
  const key = `boat|${sail}`;
  const hit = cache.get(key);
  if (hit) return hit.body;
  const b = new Builder();
  b.add(box(2.0, 0.42, 0.8), WOOD_L, [0, 0.2, 0]);
  b.add(cone(0.4, 0.7, 4), WOOD_L, [1.3, 0.2, 0], [0, 0, -Math.PI / 2], [1, 1, 0.75]);
  b.add(box(2.1, 0.08, 0.86), WOOD, [0, 0.43, 0]);
  b.add(box(1.6, 0.04, 0.6), '#c9a06a', [0, 0.38, 0]);
  b.add(cyl(0.05, 0.05, 2.4, 6), WOOD, [0, 1.6, 0]);
  b.add(tri(1.5, 1.9, 0.03), sail, [-0.1, 0.65, 0.06], [0, 0, 0]);
  b.add(box(0.3, 0.16, 0.02), '#ff4d2e', [0.16, 2.75, 0]);
  const g = b.build();
  cache.set(key, { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

// ─────────────────────── Nature ───────────────────────

/** A fluffy broadleaf tree: trunk plus a cluster of crown balls in two greens. */
export function fluffyTree(autumn: boolean): THREE.BufferGeometry {
  const key = `tree|${autumn}`;
  const hit = cache.get(key);
  if (hit) return hit.body;
  const b = new Builder();
  const [g1, g2, g3] = autumn ? ['#e8902e', '#f2b13a', '#d8742a'] : ['#4f9a33', '#69b43e', '#3f8a2e'];
  b.add(cyl(0.13, 0.2, 1.3, 7), '#7a4d29', [0, 0.65, 0]);
  b.add(cyl(0.05, 0.07, 0.6, 5), '#7a4d29', [0.22, 1.25, 0], [0, 0, -0.7]);
  b.add(ball(0.95, 1), g1, [0, 2.05, 0]);
  b.add(ball(0.7, 1), g2, [0.55, 1.75, 0.3]);
  b.add(ball(0.65, 1), g3, [-0.5, 1.8, -0.25]);
  b.add(ball(0.6, 1), g2, [0.1, 2.55, -0.35]);
  b.add(ball(0.5, 1), g1, [-0.25, 1.6, 0.5]);
  const g = b.build();
  cache.set(key, { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A cherry-blossom tree: fluffy pink crowns on a dark trunk. */
export function blossomTree(): THREE.BufferGeometry {
  const hit = cache.get('blossom');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(cyl(0.12, 0.2, 1.4, 7), '#4a2e22', [0, 0.7, 0]);
  b.add(cyl(0.05, 0.08, 0.8, 5), '#4a2e22', [0.3, 1.3, 0.1], [0.2, 0, -0.8]);
  b.add(cyl(0.05, 0.08, 0.7, 5), '#4a2e22', [-0.28, 1.3, -0.1], [-0.2, 0, 0.8]);
  b.add(ball(0.85, 1), '#ffb3d6', [0, 2.15, 0]);
  b.add(ball(0.65, 1), '#ff8fc4', [0.62, 1.85, 0.2]);
  b.add(ball(0.6, 1), '#ffc9e2', [-0.6, 1.9, -0.2]);
  b.add(ball(0.5, 1), '#ff9fcb', [0.1, 2.65, -0.3]);
  const g = b.build();
  cache.set('blossom', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A palm tree: a curved, ringed trunk, drooping fronds and coconuts. */
export function palmTree(): THREE.BufferGeometry {
  const hit = cache.get('palm');
  if (hit) return hit.body;
  const b = new Builder();
  for (let i = 0; i < 6; i++) b.add(cyl(0.13 - i * 0.008, 0.16 - i * 0.008, 0.5, 7), i % 2 ? '#9a6a3c' : '#b07c48', [i * i * 0.025, 0.25 + i * 0.46, 0], [0, 0, -i * 0.06]);
  const top: Vec3 = [0.9, 2.95, 0];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    b.add(box(1.5, 0.05, 0.38), k % 2 ? '#3f9a3a' : '#57b444', [top[0] + Math.cos(a) * 0.65, top[1] - 0.18, top[2] + Math.sin(a) * 0.65], [0, -a, -0.45]);
  }
  for (let k = 0; k < 3; k++) b.add(ball(0.11, 0), '#6b4423', [top[0] + Math.cos(k * 2.1) * 0.16, top[1] - 0.12, Math.sin(k * 2.1) * 0.16]);
  const g = b.build();
  cache.set('palm', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A wooden pier on stilts, running along +z from the shore. */
export function pier(length: number): THREE.BufferGeometry {
  const key = `pier|${length}`;
  const hit = cache.get(key);
  if (hit) return hit.body;
  const b = new Builder();
  for (let z = 0; z < length; z += 0.5) b.add(box(1.6, 0.1, 0.44), z % 1 ? WOOD_L : '#a0703d', [0, 0, z]);
  for (let z = 0.5; z < length; z += 2) for (const x of [-0.75, 0.75]) b.add(cyl(0.08, 0.08, 1.6, 6), WOOD, [x, -0.75, z]);
  for (const x of [-0.8, 0.8]) b.add(box(0.06, 0.06, length), WOOD, [x, 0.35, length / 2 - 0.25]);
  for (let z = 0; z < length; z += 2) for (const x of [-0.8, 0.8]) b.add(box(0.07, 0.4, 0.07), WOOD, [x, 0.17, z]);
  const g = b.build();
  cache.set(key, { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** A tiered pine. */
export function pineTree(): THREE.BufferGeometry {
  const hit = cache.get('pine');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(cyl(0.12, 0.17, 0.9, 6), '#6b4423', [0, 0.45, 0]);
  b.add(cone(1.05, 1.3, 8), '#2f7a2a', [0, 1.35, 0]);
  b.add(cone(0.82, 1.15, 8), '#3a8a30', [0, 2.0, 0]);
  b.add(cone(0.55, 0.95, 8), '#4b9a36', [0, 2.6, 0]);
  const g = b.build();
  cache.set('pine', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

export function bush(): THREE.BufferGeometry {
  const hit = cache.get('bush');
  if (hit) return hit.body;
  const b = new Builder();
  b.add(ball(0.45, 1), '#4f9a33', [0, 0.32, 0]);
  b.add(ball(0.35, 1), '#69b43e', [0.35, 0.25, 0.1]);
  b.add(ball(0.3, 1), '#3f8a2e', [-0.3, 0.22, -0.1]);
  b.add(ball(0.07, 0), '#ff5fa8', [0.2, 0.55, 0.25]);
  b.add(ball(0.07, 0), '#ffd23f', [-0.15, 0.5, 0.3]);
  const g = b.build();
  cache.set('bush', { body: g, glass: new THREE.BufferGeometry() });
  return g;
}

/** Soft cloud puff texture, drawn on a canvas (no image files). */
let puffTex: THREE.Texture | null = null;
export function cloudTexture(): THREE.Texture {
  if (puffTex) return puffTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const r = rng(11);
  for (let i = 0; i < 14; i++) {
    const x = 128 + (r() - 0.5) * 110, y = 140 + (r() - 0.5) * 60 - i * 1.5, rad = 40 + r() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
  }
  // A soft grey belly underneath gives the puff volume.
  const belly = ctx.createLinearGradient(0, 120, 0, 230);
  belly.addColorStop(0, 'rgba(180,195,215,0)');
  belly.addColorStop(1, 'rgba(170,185,205,0.55)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = belly;
  ctx.fillRect(0, 0, 256, 256);
  puffTex = new THREE.CanvasTexture(c);
  puffTex.colorSpace = THREE.SRGBColorSpace;
  return puffTex;
}
