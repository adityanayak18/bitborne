'use client';
/**
 * Interactive 3D trophy — React Three Fiber + drei.
 *
 *  • Fully procedural geometry (no .glb download): lathe-turned cup, torus handles, stepped plinth.
 *  • Hover / touch: the trophy leans toward the pointer, spins faster, scales up and glows.
 *  • Drag (mouse or finger) to fling it; it keeps spinning with momentum and then settles.
 *  • Tap: it "pops" (jump + squash), bursts sparkles and fires a haptic.
 *  • Mobile-safe: dpr capped at 2, no network assets (studio lighting built from Lightformers),
 *    rendering pauses when scrolled off-screen.
 *
 * Usage (lazy-load so three.js never blocks first paint):
 *   const TrophyScene = dynamic(() => import('@/components/three/TrophyScene'), { ssr: false });
 *   <TrophyScene className="h-[360px]" tint="#F5B32F" />
 */
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, Sparkles } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { haptic } from '../../lib/haptics';

// ─────────────────────── Geometry ───────────────────────

function useCupGeometry() {
  return useMemo(() => {
    // Profile of the cup + stem, revolved around Y.
    const pts = [
      [0.0, -0.55], [0.16, -0.55], [0.14, -0.45], [0.09, -0.32], [0.08, -0.12],
      [0.14, -0.04], [0.32, 0.06], [0.5, 0.3], [0.6, 0.62], [0.63, 0.9], [0.66, 0.96], [0.6, 0.96],
      [0.56, 0.68], [0.45, 0.4], [0.0, 0.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 64);
    g.computeVertexNormals();
    return g;
  }, []);
}

// ─────────────────────── Trophy mesh ───────────────────────

function Trophy({ tint }: { tint: string }) {
  const root = useRef<THREE.Group>(null!);
  const spinner = useRef<THREE.Group>(null!);
  const cup = useCupGeometry();

  // ONE material shared by every gold part, so the hover glow lights the whole trophy.
  // (A JSX material element reused across meshes creates a separate material per mesh,
  // and a shared ref would only point at the last one.)
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({
    metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08,
    emissiveIntensity: 0.05, envMapIntensity: 1.4,
  }), []);
  useEffect(() => { gold.color.set(tint); gold.emissive.set(tint); }, [gold, tint]);
  useEffect(() => () => gold.dispose(), [gold]);

  const [hovered, setHovered] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  // Mutable physics state (kept outside React to avoid re-renders every frame).
  const s = useRef({ spinVel: 0.6, pop: 0, scale: 1, dragging: false, lastX: 0, downAt: 0, moved: 0 });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'grab' : '';
    return () => { document.body.style.cursor = ''; };
  }, [hovered]);

  useFrame((state, dt) => {
    const st = s.current;
    const d = Math.min(dt, 1 / 30); // clamp: avoids huge jumps after a tab switch

    // Spin: drift back to an idle speed (faster while hovered), keep momentum after a fling.
    const idle = hovered ? 2.2 : 0.6;
    if (!st.dragging) st.spinVel = THREE.MathUtils.damp(st.spinVel, idle, 1.6, d);
    spinner.current.rotation.y += st.spinVel * d;

    // Lean toward the pointer (state.pointer is -1..1 in both axes).
    const targetX = hovered ? -state.pointer.y * 0.35 : 0;
    const targetZ = hovered ? -state.pointer.x * 0.25 : 0;
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, targetX, 6, d);
    root.current.rotation.z = THREE.MathUtils.damp(root.current.rotation.z, targetZ, 6, d);

    // Pop: decaying jump + squash/stretch.
    st.pop = Math.max(0, st.pop - d * 1.8);
    const p = st.pop;
    const jump = Math.sin((1 - p) * Math.PI) * p * 0.9;
    const squash = 1 + Math.sin((1 - p) * Math.PI * 3) * p * 0.18;
    st.scale = THREE.MathUtils.damp(st.scale, hovered ? 1.12 : 1, 8, d);
    root.current.position.y = jump;
    root.current.scale.set(st.scale / squash, st.scale * squash, st.scale / squash);

    // Glow when hovered.
    gold.emissiveIntensity = THREE.MathUtils.damp(gold.emissiveIntensity, hovered ? 0.35 : 0.05, 5, d);
  });

  // Pointer handling: one code path for mouse and touch.
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    Object.assign(s.current, { dragging: true, lastX: e.clientX, downAt: performance.now(), moved: 0 });
    setHovered(true);
    document.body.style.cursor = 'grabbing';
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const st = s.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    st.moved += Math.abs(dx);
    st.lastX = e.clientX;
    spinner.current.rotation.y += dx * 0.012;
    st.spinVel = dx * 0.9; // last movement becomes fling velocity
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    const st = s.current;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    st.dragging = false;
    // A short press with little movement counts as a tap → pop.
    if (st.moved < 6 && performance.now() - st.downAt < 350) {
      st.pop = 1;
      st.spinVel += 9;
      setBurstKey(k => k + 1);
      haptic('pop');
    }
    if (e.pointerType !== 'mouse') setHovered(false); // touch has no "hover out"
  };

  return (
    <group
      ref={root}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => { if (!s.current.dragging) setHovered(false); }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <group ref={spinner}>
        {/* Cup + stem */}
        <mesh geometry={cup} material={gold} castShadow position={[0, 0.25, 0]} />

        {/* Handles */}
        {[-1, 1].map(side => (
          // A 225° arc bulging away from the cup, centred just outside the wall so both ends meet it.
          <mesh key={side} material={gold} position={[side * 0.63, 0.85, 0]} rotation={[0, 0, side === 1 ? -Math.PI * 0.625 : Math.PI * 0.375]} castShadow>
            <torusGeometry args={[0.22, 0.045, 16, 48, Math.PI * 1.25]} />
          </mesh>
        ))}

        {/* Gem on the front of the cup */}
        <mesh position={[0, 0.82, 0.56]} rotation={[0.25, 0, 0]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshPhysicalMaterial color="#ff4fa3" transmission={0.6} thickness={0.4} roughness={0.05} ior={2.2} emissive="#ff4fa3" emissiveIntensity={0.6} />
        </mesh>

        {/* Stepped plinth */}
        <mesh material={gold} position={[0, -0.36, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.42, 0.12, 48]} />
        </mesh>
        <mesh position={[0, -0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.24, 0.95]} />
          <meshStandardMaterial color="#1b1613" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Glowing trim line on the plinth */}
        <mesh position={[0, -0.43, 0]}>
          <boxGeometry args={[0.97, 0.02, 0.97]} />
          <meshBasicMaterial color={tint} toneMapped={false} />
        </mesh>
      </group>

      {/* Ambient sparkle that intensifies on hover; re-keyed on tap for a burst */}
      <Sparkles count={hovered ? 40 : 18} scale={[2.2, 2.2, 2.2]} size={hovered ? 4 : 2.5} speed={0.6} color={tint} position={[0, 0.4, 0]} />
      {burstKey > 0 && <Burst key={burstKey} color={tint} />}
    </group>
  );
}

/** Short-lived sparkle explosion on tap. */
function Burst({ color }: { color: string }) {
  const ref = useRef<THREE.Group>(null!);
  const life = useRef(1);
  useFrame((_, dt) => {
    life.current = Math.max(0, life.current - dt * 1.4);
    const k = 1 - life.current;
    ref.current.scale.setScalar(0.6 + k * 2.4);
    ref.current.visible = life.current > 0;
  });
  return (
    <group ref={ref} position={[0, 0.6, 0]}>
      <Sparkles count={60} scale={1.6} size={7} speed={2.5} color={color} noise={2} />
    </group>
  );
}

// ─────────────────────── Scene ───────────────────────

export interface TrophySceneProps {
  className?: string;
  /** Metal color: gold by default; swap per rarity or language (e.g. Python yellow). */
  tint?: string;
}

export default function TrophyScene({ className = 'h-[360px] w-full', tint = '#F5B32F' }: TrophySceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering when off-screen: big battery win on phones.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className={`${className} touch-none select-none`} role="img" aria-label="Interactive 3D trophy. Drag to spin, tap to celebrate.">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 2]}
        shadows
        // Framed on the trophy's middle (it spans y ≈ -0.66…1.21), far enough back to leave
        // headroom for the hover scale-up, the float and the tap "pop" jump.
        camera={{ position: [0, 0.9, 5.2], fov: 35 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.35, 0)}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        {/* Studio lighting from Lightformers — no HDR download needed */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={4} position={[0, 3, 2]} scale={[6, 1, 1]} />
          <Lightformer form="rect" intensity={2} position={[-3, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 1, 1]} color="#ff4fa3" />
          <Lightformer form="rect" intensity={2} position={[3, 1, 1]} rotation-y={-Math.PI / 2} scale={[4, 1, 1]} color="#ff7a1a" />
          <Lightformer form="ring" intensity={1.5} position={[0, 0, -4]} scale={3} />
          {/* Fill from below and in front: the bowl flares outward, so its wall faces down and
              reflects the floor. With nothing there, pure metal renders almost black. */}
          <Lightformer form="rect" intensity={1.6} position={[0, -3, 1]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#FFE2A8" />
          <Lightformer form="rect" intensity={0.9} position={[0, 0.5, 6]} scale={[10, 5, 1]} color="#FFF4DC" />
        </Environment>
        <directionalLight position={[2, 4, 3]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />

        <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.35} floatingRange={[-0.05, 0.08]}>
          <Trophy tint={tint} />
        </Float>

        <ContactShadows position={[0, -0.72, 0]} opacity={0.55} scale={4} blur={2.6} far={2} color="#000000" />
      </Canvas>
    </div>
  );
}
