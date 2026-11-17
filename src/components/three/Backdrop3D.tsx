'use client';
/**
 * Scroll-driven 3D backdrop: chunky toon shapes floating at different depths behind the
 * page. Scrolling moves the camera down through them, so near shapes rush past and far
 * ones drift — real perspective parallax, not layered images.
 *
 *  • Shapes recycle (wrap around) so any page length is covered with a fixed mesh count.
 *  • Scroll speed adds spin and a slight camera tilt, so fast flicks feel physical.
 *  • Cheap on phones: 16 low-poly meshes, no shadows, no post-processing, dpr capped at 1.5.
 *  • Decorative only: pointer-events off, hidden from assistive tech.
 */
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

const PALETTE = ['#c8ff2e', '#ff4fa3', '#ff7a1a', '#ffd23f', '#fff3dc', '#ff4d2e'];
const SPAN = 15;           // world-units of height the shapes are spread over before wrapping
const PX_PER_UNIT = 140;   // how many scrolled pixels move the camera one world unit

type Kind = 'torus' | 'knot' | 'ico' | 'capsule' | 'cone' | 'coin' | 'box';
interface Shape { kind: Kind; x: number; y: number; z: number; s: number; color: string; spin: THREE.Vector3; phase: number }

/** Deterministic layout: the same scene on every visit and every device. */
function layout(): Shape[] {
  let h = 0x9e3779b9;
  const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const kinds: Kind[] = ['torus', 'knot', 'ico', 'capsule', 'cone', 'coin', 'box', 'torus'];
  return Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const z = -1.5 - r() * 7;                      // depth: near shapes are bigger and faster
    return {
      kind: kinds[i % kinds.length],
      x: side * (1.6 + r() * 2.6) * (1 + -z * 0.12), // keep the centre column clear for content
      y: (i / 16) * SPAN + r() * 1.2,
      z, s: 0.35 + r() * 0.5,
      color: PALETTE[i % PALETTE.length],
      spin: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9),
      phase: r() * Math.PI * 2,
    };
  });
}

function Geometry({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'torus': return <torusGeometry args={[0.7, 0.3, 12, 28]} />;
    case 'knot': return <torusKnotGeometry args={[0.55, 0.2, 64, 10]} />;
    case 'ico': return <icosahedronGeometry args={[0.8, 0]} />;
    case 'capsule': return <capsuleGeometry args={[0.38, 0.9, 6, 14]} />;
    case 'cone': return <coneGeometry args={[0.65, 1.1, 5]} />;
    case 'coin': return <cylinderGeometry args={[0.75, 0.75, 0.22, 28]} />;
    default: return <boxGeometry args={[1, 1, 1]} />;
  }
}

function Shapes() {
  const shapes = useMemo(layout, []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef({ camY: 0, lastScroll: 0, speed: 0 });
  // Three flat bands of light and shade: a cel-shaded, sticker-like look.
  const ramp = useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    tex.minFilter = tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame(({ camera, clock }, dt) => {
    const st = state.current;
    const d = Math.min(dt, 1 / 30);
    const scroll = window.scrollY;
    st.speed = THREE.MathUtils.damp(st.speed, (scroll - st.lastScroll) / Math.max(d, 1e-3) / 1200, 6, d);
    st.lastScroll = scroll;
    st.camY = THREE.MathUtils.damp(st.camY, -scroll / PX_PER_UNIT, 7, d);

    camera.position.y = st.camY;
    camera.rotation.x = THREE.MathUtils.clamp(-st.speed * 0.12, -0.25, 0.25);   // lean into the scroll

    const t = clock.elapsedTime;
    shapes.forEach((sh, i) => {
      const m = refs.current[i];
      if (!m) return;
      // Wrap each shape into the window around the camera so the field never runs out.
      const rel = THREE.MathUtils.euclideanModulo(-sh.y - st.camY + SPAN / 2, SPAN) - SPAN / 2;
      m.position.set(sh.x + Math.sin(t * 0.3 + sh.phase) * 0.25, st.camY + rel + Math.sin(t * 0.5 + sh.phase) * 0.2, sh.z);
      const boost = 1 + Math.abs(st.speed) * 5;
      m.rotation.x += sh.spin.x * d * boost;
      m.rotation.y += sh.spin.y * d * boost;
      m.rotation.z += sh.spin.z * d * boost;
    });
  });

  return (
    <>
      {shapes.map((sh, i) => (
        <mesh key={i} ref={el => { refs.current[i] = el; }} scale={sh.s}>
          <Geometry kind={sh.kind} />
          <meshToonMaterial color={sh.color} gradientMap={ramp} />
        </mesh>
      ))}
    </>
  );
}

export default function Backdrop3D() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 50 }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <fog attach="fog" args={['#0f0c0a', 5, 14]} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <Shapes />
      </Canvas>
    </div>
  );
}
