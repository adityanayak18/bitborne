'use client';
/**
 * Cannon fire for the pirate wars: iron balls arcing over the water, muzzle flashes and powder
 * smoke, a splash where a ball misses, fire and black smoke where it hits. Everything lives in
 * two fixed pools drawn as two instanced meshes, so a whole sea battle costs two draw calls and
 * allocates nothing while it runs.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

interface Ball { on: boolean; t: number; T: number; wait: number; a: THREE.Vector3; b: THREE.Vector3; arc: number; hit: boolean; land: (() => void) | null }
interface Puff { on: boolean; t: number; life: number; p: THREE.Vector3; v: THREE.Vector3; size: number; tall: number }

const BALLS = 40, PUFFS = 200;
const C = {
  flash: new THREE.Color('#ffcf5a'), powder: new THREE.Color('#efe8dc'), spray: new THREE.Color('#f4fbff'),
  fire: new THREE.Color('#ff8a2a'), soot: new THREE.Color('#4d4640'),
};

export interface Guns {
  /**
   * A gun fires a ball from `from` to `to`, `wait` seconds from now. A `hit` lands on a ship
   * (fire and smoke, then `land` is called); a miss raises a splash on the sea.
   */
  fire: (from: THREE.Vector3, to: THREE.Vector3, hit: boolean, wait?: number, land?: () => void) => void;
  /** A puff of black smoke drifting up from a battered ship. */
  smoke: (x: number, y: number, z: number) => void;
}

export default function Cannons({ api, sea }: { api: MutableRefObject<Guns | null>; sea: number }) {
  const ballRef = useRef<THREE.InstancedMesh>(null);
  const puffRef = useRef<THREE.InstancedMesh>(null);
  const ballGeo = useMemo(() => new THREE.SphereGeometry(0.42, 8, 6), []);
  const ballMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d1a18', roughness: 0.5, metalness: 0.4 }), []);
  const puffGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const puffMat = useMemo(() => new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), []);
  const pool = useMemo(() => ({
    balls: Array.from({ length: BALLS }, (): Ball => ({ on: false, t: 0, T: 1, wait: 0, a: new THREE.Vector3(), b: new THREE.Vector3(), arc: 0, hit: false, land: null })),
    puffs: Array.from({ length: PUFFS }, (): Puff => ({ on: false, t: 0, life: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), size: 1, tall: 1 })),
    next: 0, busy: false,
  }), []);
  /** What happens when a ball leaves the gun and when it lands (set up with the puffs below). */
  const on = useRef<{ fired: (b: Ball) => void; land: (b: Ball) => void } | null>(null);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3(), zero: new THREE.Matrix4().makeScale(0, 0, 0) }), []);

  useEffect(() => {
    // A puff appears somewhere in the pool, in its own colour.
    const puff = (x: number, y: number, z: number, color: THREE.Color, life: number, size: number, vx = 0, vy = 0, vz = 0, tall = 1) => {
      const i = pool.next = (pool.next + 1) % PUFFS, f = pool.puffs[i];
      f.on = true; f.t = 0; f.life = life; f.size = size; f.tall = tall; f.p.set(x, y, z); f.v.set(vx, vy, vz);
      puffRef.current?.setColorAt(i, color);
      if (puffRef.current?.instanceColor) puffRef.current.instanceColor.needsUpdate = true;
      pool.busy = true;
    };
    const land = (ball: Ball) => {
      const { x, y, z } = ball.b;
      if (ball.hit) {
        puff(x, y, z, C.fire, 0.35, 1.4);
        for (let k = 0; k < 3; k++) puff(x + (Math.random() - 0.5) * 2, y + 0.5, z + (Math.random() - 0.5) * 2, C.soot, 2 + Math.random(), 1.3, 0, 2.2 + Math.random(), 0);
        ball.land?.();
      } else {
        // A column of spray and a few drops thrown out round it.
        puff(x, sea + 0.4, z, C.spray, 0.8, 1.1, 0, 3, 0, 2.6);
        for (let k = 0; k < 4; k++) { const a = Math.random() * Math.PI * 2; puff(x, sea + 0.3, z, C.spray, 0.6, 0.5, Math.cos(a) * 4, 3.5, Math.sin(a) * 4); }
      }
    };
    api.current = {
      fire: (from, to, hit, wait = 0, onLand) => {
        const ball = pool.balls.find(b => !b.on);
        if (!ball) return;
        const d = from.distanceTo(to);
        ball.on = true; ball.t = 0; ball.wait = wait; ball.T = 0.7 + d / 70; ball.arc = 1.5 + d * 0.05;
        ball.a.copy(from); ball.b.copy(to); ball.hit = hit; ball.land = onLand ?? null;
        pool.busy = true;
      },
      smoke: (x, y, z) => puff(x, y, z, C.soot, 2.4, 1.1, (Math.random() - 0.5) * 0.8, 2.4, (Math.random() - 0.5) * 0.8),
    };
    // Fired: the flash and the smoke come when the ball leaves the gun (after its wait).
    const fired = (ball: Ball) => {
      const dx = ball.b.x - ball.a.x, dz = ball.b.z - ball.a.z, d = Math.hypot(dx, dz) || 1;
      puff(ball.a.x, ball.a.y, ball.a.z, C.flash, 0.18, 0.9);
      puff(ball.a.x + (dx / d) * 1.2, ball.a.y + 0.2, ball.a.z + (dz / d) * 1.2, C.powder, 1.6, 1.3, (dx / d) * 2.5, 0.9, (dz / d) * 2.5);
    };
    on.current = { land, fired };
    return () => { api.current = null; };
  }, [api, pool, sea]);

  useFrame((_, rawDt) => {
    if (!pool.busy || !on.current) return;
    const dt = Math.min(rawDt, 1 / 30), balls = ballRef.current, puffs = puffRef.current;
    if (!balls || !puffs) return;
    const { land, fired } = on.current;
    let busy = false;
    pool.balls.forEach((ball, i) => {
      if (!ball.on) { balls.setMatrixAt(i, tmp.zero); return; }
      busy = true;
      if (ball.wait > 0) {
        ball.wait -= dt;
        if (ball.wait <= 0) fired(ball);
        balls.setMatrixAt(i, tmp.zero); return;
      }
      if (ball.t === 0) { ball.t = 1e-6; if (ball.wait === 0) fired(ball); }
      ball.t += dt;
      const u = Math.min(1, ball.t / ball.T);
      tmp.p.lerpVectors(ball.a, ball.b, u); tmp.p.y += ball.arc * 4 * u * (1 - u);
      balls.setMatrixAt(i, tmp.m.makeTranslation(tmp.p.x, tmp.p.y, tmp.p.z));
      if (u >= 1) { ball.on = false; land(ball); balls.setMatrixAt(i, tmp.zero); }
    });
    pool.puffs.forEach((f, i) => {
      if (!f.on) { puffs.setMatrixAt(i, tmp.zero); return; }
      busy = true;
      f.t += dt;
      const u = f.t / f.life;
      if (u >= 1) { f.on = false; puffs.setMatrixAt(i, tmp.zero); return; }
      f.p.addScaledVector(f.v, dt); f.v.multiplyScalar(1 - Math.min(1, dt * 1.8));
      // Swells as it drifts, then shrinks away at the end.
      const s = f.size * (0.5 + 1.1 * u) * (u > 0.7 ? (1 - u) / 0.3 : 1);
      puffs.setMatrixAt(i, tmp.m.compose(f.p, tmp.q, tmp.s.set(s, s * f.tall, s)));
    });
    balls.instanceMatrix.needsUpdate = true; puffs.instanceMatrix.needsUpdate = true;
    pool.busy = busy;
  });

  useEffect(() => {
    // Every slot starts empty, with a colour buffer ready for the puffs.
    const balls = ballRef.current, puffs = puffRef.current;
    if (!balls || !puffs) return;
    for (let i = 0; i < BALLS; i++) balls.setMatrixAt(i, tmp.zero);
    for (let i = 0; i < PUFFS; i++) { puffs.setMatrixAt(i, tmp.zero); puffs.setColorAt(i, C.powder); }
    balls.instanceMatrix.needsUpdate = true; puffs.instanceMatrix.needsUpdate = true;
    if (puffs.instanceColor) puffs.instanceColor.needsUpdate = true;
  }, [tmp]);

  return (
    <>
      <instancedMesh ref={ballRef} args={[ballGeo, ballMat, BALLS]} frustumCulled={false} />
      <instancedMesh ref={puffRef} args={[puffGeo, puffMat, PUFFS]} frustumCulled={false} />
    </>
  );
}
