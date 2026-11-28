'use client';
/**
 * A life-size person (1.75 m) for the hero: real human proportions (head about 1/7.5 of the
 * height, arms reaching mid-thigh), jointed hips, knees, ankles, shoulders and elbows, hands,
 * a face with eyes, brows, nose, ears and mouth, and hair.
 *
 * It walks and runs with a proper gait: the stride lengthens and the knees and elbows bend
 * more as the speed rises, hips and shoulders counter-rotate, the body bobs twice per stride,
 * and when standing still the person breathes and looks around. Speed comes in through `pose`
 * (metres per second), so the feet keep pace with the ground instead of sliding.
 *
 * Origin at the feet, facing +z. Built from smooth primitives (no model files).
 */
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import * as THREE from 'three';
import type { Look } from '@/game/shop';

export interface Pose { speed: number }

const HIP_Y = 0.95;         // hip joints
const SPINE_Y = 0.05;       // spine base, above the hips
const HEAD_Y = 0.63;        // head centre, above the spine base (head centre ≈ 1.63 m)
/** Accessories (hats, crowns, helmets, beards) were modelled around a head at y 1.72 with radius 0.3: this maps them onto this head. */
const HEAD_K = 0.375;

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

function useGeometry() {
  return useMemo(() => {
    const torso = new THREE.LatheGeometry(v2([[0.001, -0.03], [0.132, -0.02], [0.138, 0.08], [0.15, 0.18], [0.17, 0.29], [0.18, 0.37], [0.17, 0.43], [0.13, 0.48], [0.07, 0.515], [0.001, 0.525]]), 28);
    const skirt = new THREE.LatheGeometry(v2([[0.15, 0.02], [0.2, -0.2], [0.27, -0.55], [0.33, -0.86], [0.001, -0.87]]), 28);
    const cyl = (a: number, b: number, h: number) => { const g = new THREE.CylinderGeometry(a, b, h, 16); g.translate(0, -h / 2, 0); return g; };
    const shoe = new THREE.CapsuleGeometry(0.048, 0.15, 6, 12); shoe.rotateX(Math.PI / 2);
    // Hair: a cap tilted back, so it frames the forehead and covers the back of the head.
    const hair = new THREE.SphereGeometry(0.113, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const nape = new THREE.SphereGeometry(0.11, 24, 12, Math.PI, Math.PI, Math.PI * 0.2, Math.PI * 0.42);
    return {
      torso, skirt, shoe, hair, nape,
      pelvis: new THREE.SphereGeometry(0.15, 24, 16),
      thigh: cyl(0.072, 0.052, 0.43), shin: cyl(0.052, 0.037, 0.42),
      upper: cyl(0.05, 0.04, 0.29), fore: cyl(0.04, 0.03, 0.25),
      joint: new THREE.SphereGeometry(1, 14, 10),
      neck: cyl(0.05, 0.056, 0.12),
      skull: new THREE.SphereGeometry(0.105, 32, 24),
      sole: new THREE.BoxGeometry(0.1, 0.025, 0.27),
      thumb: new THREE.CapsuleGeometry(0.014, 0.035, 4, 8),
    };
  }, []);
}

const cloth = (color: string, extra: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.86, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), ...extra,
});

export default function Person({ look, shirt, pose, headwear, back, hand }: {
  look: Look; shirt: string; pose: MutableRefObject<Pose>;
  /** Hats and character headwear, in the accessories' own frame (see HEAD_K). */
  headwear?: ReactNode;
  /** Things worn on the back (a sword, a backpack…), attached to the spine. */
  back?: ReactNode;
  /** Something held in the right hand (a staff). */
  hand?: ReactNode;
}) {
  const g = useGeometry();
  const metal = look.head === 'helmet' || !!look.boxHead;
  const suited = metal || look.head === 'bubble';
  const m = useMemo(() => {
    const skinCol = new THREE.Color(look.skin);
    return {
      skin: new THREE.MeshPhysicalMaterial({ color: look.skin, roughness: 0.55, sheen: 0.25, sheenColor: skinCol.clone().lerp(new THREE.Color('#ffd9c4'), 0.5) }),
      shirt: metal ? new THREE.MeshStandardMaterial({ color: shirt, metalness: 0.7, roughness: 0.32 }) : cloth(shirt),
      collar: cloth(new THREE.Color(shirt).multiplyScalar(0.8).getStyle()),
      pants: cloth(look.pants, { roughness: 0.9 }),
      dress: cloth(look.dress ?? '#7b2d8b'),
      shoe: new THREE.MeshStandardMaterial({ color: suited ? '#e6e9ec' : '#3a2618', roughness: 0.5, metalness: metal ? 0.5 : 0 }),
      sole: new THREE.MeshStandardMaterial({ color: '#1c130c', roughness: 0.9 }),
      belt: new THREE.MeshStandardMaterial({ color: '#2f1f13', roughness: 0.6 }),
      buckle: new THREE.MeshStandardMaterial({ color: '#d9b25a', roughness: 0.3, metalness: 0.8 }),
      hair: new THREE.MeshStandardMaterial({ color: look.hair ?? (look.big ? look.skin : '#4a2e1a'), roughness: 0.75 }),
      white: new THREE.MeshStandardMaterial({ color: '#f6f2ec', roughness: 0.25 }),
      iris: new THREE.MeshStandardMaterial({ color: '#3b2a1c', roughness: 0.2 }),
      lips: new THREE.MeshStandardMaterial({ color: skinCol.clone().lerp(new THREE.Color('#a4473b'), 0.45).getStyle(), roughness: 0.5 }),
      cape: cloth(look.cape ?? '#c0392b', { side: THREE.DoubleSide }),
      tail: cloth(look.tail ?? '#5a351c', { roughness: 1 }),
    };
  }, [look, shirt, metal, suited]);
  // Forearms show skin (rolled-up sleeves) unless the outfit covers them.
  const foreMat = suited || look.dress || look.cape || look.big ? (look.big ? m.skin : m.shirt) : m.skin;
  const handMat = suited ? m.shirt : m.skin;

  // Joints, animated every frame.
  const J = useRef<Record<string, THREE.Object3D | null>>({});
  const at = (k: string) => (o: THREE.Object3D | null) => { J.current[k] = o; };
  const st = useRef({ p: 0, w: 0, run: 0, t: Math.random() * 10 });
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30), s = st.current, j = J.current, v = pose.current.speed;
    s.t += dt;
    s.w = THREE.MathUtils.damp(s.w, v > 0.25 ? 1 : 0, 9, dt);
    s.run = THREE.MathUtils.damp(s.run, THREE.MathUtils.clamp((v - 3) / 4, 0, 1), 5, dt);
    const stride = THREE.MathUtils.lerp(1.45, 2.7, s.run);           // metres per full cycle (two steps)
    if (v > 0.25) s.p += dt * (v / stride) * Math.PI * 2;
    else s.p += (Math.round(s.p / Math.PI) * Math.PI - s.p) * Math.min(1, dt * 5); // settle with the feet together
    const { p, w, run, t } = s, sin = Math.sin(p), cos = Math.cos(p);
    const legA = (0.48 + run * 0.32) * w, kneeA = (0.85 + run * 0.75) * w, armA = (0.42 + run * 0.3) * w;
    const still = 1 - w, breathe = Math.sin(t * 1.7);
    const set = (k: string, x: number, y = 0, z = 0) => { const o = j[k]; if (o) o.rotation.set(x, y, z); };

    const thL = -legA * sin, thR = legA * sin;
    const knL = 0.06 * w + kneeA * Math.pow(Math.max(0, cos), 1.3), knR = 0.06 * w + kneeA * Math.pow(Math.max(0, -cos), 1.3);
    set('thighL', thL, 0, 0.015); set('thighR', thR, 0, -0.015);
    set('kneeL', knL); set('kneeR', knR);
    set('footL', -(thL + knL) * 0.65); set('footR', -(thR + knR) * 0.65);

    const elbow = 0.18 + w * 0.22 + run * 0.95;
    set('armL', armA * sin + still * 0.03 * breathe, 0, -0.1 - run * 0.06);
    set('armR', -armA * sin - still * 0.03 * breathe, 0, 0.1 + run * 0.06);
    set('elbowL', -(elbow + armA * 0.35 * Math.max(0, -sin)));
    set('elbowR', -(elbow + armA * 0.35 * Math.max(0, sin)));

    const hips = j.hips;
    if (hips) {
      hips.position.y = HIP_Y + (0.025 + run * 0.04) * w * (Math.abs(cos) - 0.65) - run * 0.04;
      hips.rotation.y = 0.1 * w * sin;
    }
    const lean = 0.03 + run * 0.2;
    set('spine', lean + still * 0.012 * breathe, -0.17 * w * sin);
    set('head', -lean * 0.7, still * Math.sin(t * 0.33) * 0.35 + 0.1 * w * sin);
    set('cape', 0.08 + w * 0.2 + run * 0.45 + Math.sin(t * 7) * 0.04 * w);
  });

  const legsShown = !look.dress;
  const leg = (side: 1 | -1) => {
    const k = side < 0 ? 'L' : 'R';
    return (
      <group key={k} ref={at(`thigh${k}`)} position={[side * 0.092, -0.02, 0]}>
        <mesh geometry={g.thigh} material={m.pants} castShadow visible={legsShown} />
        <group ref={at(`knee${k}`)} position={[0, -0.43, 0]}>
          <mesh geometry={g.joint} material={m.pants} scale={0.052} visible={legsShown} />
          <mesh geometry={g.shin} material={m.pants} castShadow visible={legsShown} />
          <group ref={at(`foot${k}`)} position={[0, -0.42, 0]}>
            <mesh geometry={g.shoe} material={m.shoe} castShadow position={[0, -0.035, 0.045]} scale={[1.12, 0.85, 1]} />
            <mesh geometry={g.sole} material={m.sole} position={[0, -0.077, 0.045]} />
          </group>
        </group>
      </group>
    );
  };
  const arm = (side: 1 | -1) => {
    const k = side < 0 ? 'L' : 'R';
    return (
      <group key={k} ref={at(`arm${k}`)} position={[side * 0.2, 0.43, 0]}>
        <mesh geometry={g.joint} material={m.shirt} scale={[0.054, 0.05, 0.052]} position={[-side * 0.008, -0.01, 0]} castShadow />
        <mesh geometry={g.upper} material={look.big ? m.skin : m.shirt} castShadow />
        <group ref={at(`elbow${k}`)} position={[0, -0.29, 0]}>
          <mesh geometry={g.joint} material={foreMat} scale={0.041} />
          <mesh geometry={g.fore} material={foreMat} castShadow />
          <group position={[0, -0.28, 0]}>
            <mesh geometry={g.joint} material={handMat} scale={[0.032, 0.052, 0.022]} position={[0, -0.01, 0.006]} castShadow />
            <mesh geometry={g.thumb} material={handMat} position={[-side * 0.022, 0.008, 0.024]} rotation={[0.5, 0, side * 0.5]} />
            {side > 0 && hand}
          </group>
        </group>
      </group>
    );
  };

  return (
    <group scale={look.big ? [1.22, 1.08, 1.2] : 1}>
      {/* Soft contact shadow under the feet */}
      <mesh position={[0, 0.015, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.36, 24]} /><meshBasicMaterial color="#000" transparent opacity={0.2} depthWrite={false} /></mesh>
      <group ref={at('hips')} position={[0, HIP_Y, 0]}>
        <mesh geometry={g.pelvis} material={m.pants} scale={[1, 0.62, 0.74]} castShadow visible={legsShown} />
        {leg(-1)}
        {leg(1)}
        {look.tail && <mesh material={m.tail} castShadow position={[0, -0.02, -0.14]} rotation-x={-0.9}><capsuleGeometry args={[0.05, 0.45, 4, 10]} /></mesh>}

        <group ref={at('spine')} position={[0, SPINE_Y, 0]}>
          <mesh geometry={g.torso} material={m.shirt} scale={[1, 1, 0.64]} castShadow />
          {look.dress && <mesh geometry={g.skirt} material={m.dress} scale={[1, 1, 0.85]} castShadow />}
          {!look.dress && <>
            <mesh material={m.belt} scale={[1, 1, 0.66]} position={[0, 0.01, 0]}><cylinderGeometry args={[0.142, 0.142, 0.05, 24]} /></mesh>
            <mesh material={m.buckle} position={[0, 0.01, 0.094]}><boxGeometry args={[0.05, 0.038, 0.012]} /></mesh>
          </>}
          <mesh material={m.collar} position={[0, 0.5, 0.005]} rotation-x={Math.PI / 2} scale={[1, 0.8, 1]}><torusGeometry args={[0.062, 0.017, 8, 20]} /></mesh>
          <mesh geometry={g.neck} material={m.skin} position={[0, 0.6, 0]} />
          {arm(-1)}
          {arm(1)}
          {back}
          {look.cape && (
            <group ref={at('cape')} position={[0, 0.47, -0.12]}>
              <mesh material={m.cape} castShadow position={[0, -0.47, -0.02]}><boxGeometry args={[0.42, 0.95, 0.015]} /></mesh>
            </group>
          )}

          <group ref={at('head')} position={[0, HEAD_Y, 0]}>
            {look.boxHead ? null : <>
              <mesh geometry={g.skull} material={m.skin} scale={[0.9, 1.12, 1]} castShadow />
              {/* Jaw and chin */}
              <mesh geometry={g.joint} material={m.skin} position={[0, -0.084, 0.058]} scale={[0.036, 0.028, 0.032]} />
              {/* Ears */}
              {[-1, 1].map(s => <mesh key={s} geometry={g.joint} material={m.skin} position={[s * 0.096, -0.005, -0.005]} scale={[0.012, 0.026, 0.019]} />)}
              {/* Eyes: whites, irises, brows */}
              {[-1, 1].map(s => (
                <group key={s} position={[s * 0.035, 0.014, 0.088]} rotation-y={s * 0.32}>
                  <mesh geometry={g.joint} material={m.white} scale={[0.0165, 0.0115, 0.009]} />
                  <mesh geometry={g.joint} material={m.iris} position={[0, -0.001, 0.0065]} scale={[0.0078, 0.0078, 0.004]} />
                  <mesh material={m.hair} position={[0, 0.022, 0.004]} rotation-z={s * -0.14}><boxGeometry args={[0.034, 0.006, 0.008]} /></mesh>
                </group>
              ))}
              {/* Nose and mouth */}
              <mesh geometry={g.joint} material={m.skin} position={[0, -0.012, 0.097]} scale={[0.011, 0.02, 0.013]} />
              <mesh geometry={g.joint} material={m.lips} position={[0, -0.047, 0.085]} scale={[0.016, 0.0045, 0.006]} />
              {look.head !== 'bubble' && look.head !== 'helmet' && <>
                <mesh geometry={g.hair} material={m.hair} position={[0, 0.014, -0.012]} rotation-x={-0.5} scale={[0.97, 1.05, 1]} castShadow />
                <mesh geometry={g.nape} material={m.hair} position={[0, 0.0, -0.008]} scale={[0.97, 1.08, 1.0]} />
              </>}
            </>}
            {/* Accessories made for the bigger, older head: shrink and centre them on this one. */}
            <group scale={HEAD_K}><group position={[0, -1.72, 0]}>{headwear}</group></group>
          </group>
        </group>
      </group>
    </group>
  );
}
