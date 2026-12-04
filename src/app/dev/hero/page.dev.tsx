'use client';
/**
 * Character QA page (not linked from the app): every character close up, standing, walking or
 * running, next to a cottage door for scale. Use it to judge the hero's proportions and gait.
 */
import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import Person, { type Pose } from '@/components/three/Person';
import { cottage } from '@/components/three/kit';
import { SHOP } from '@/game/shop';

const SPEEDS = { stand: 0, walk: 1.5, jog: 4.6, run: 10 } as const;

function Cast({ speed }: { speed: number }) {
  const chars = SHOP.filter(i => i.slot === 'character' && i.look);
  const pose = useRef<Pose>({ speed });
  pose.current.speed = speed;
  const house = useMemo(() => cottage({ roof: '#c0582f', locked: false, variant: 1 }), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), []);
  return (
    <>
      <group position={[0, 0, -4]} scale={3}>
        <mesh geometry={house.body} material={mat} castShadow receiveShadow />
      </group>
      {chars.map((c, i) => (
        <group key={c.id} position={[(i - (chars.length - 1) / 2) * 0.9, 0, 0]}>
          <Person look={c.look!} shirt={c.look!.shirt ?? '#c0392b'} pose={pose} />
        </group>
      ))}
    </>
  );
}

export default function HeroCheck() {
  const [mode, setMode] = useState<keyof typeof SPEEDS>('stand');
  const close = typeof location !== 'undefined' && location.hash === '#face';
  return (
    <div className="fixed inset-0 bg-[#cfe9f6]">
      <Canvas shadows camera={{ position: close ? [0, 1.62, 1.5] : [0, 1.6, 6], fov: 35 }}>
        <hemisphereLight args={['#d8ecff', '#6f8f45', 1.1]} />
        <directionalLight position={[4, 8, 5]} intensity={2.4} castShadow />
        <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#7cc84a" /></mesh>
        <Cast speed={SPEEDS[mode]} />
        <OrbitControls target={close ? [0, 1.58, 0] : [0, 1, 0]} />
      </Canvas>
      <div className="absolute left-3 top-3 flex gap-2">
        {(Object.keys(SPEEDS) as (keyof typeof SPEEDS)[]).map(k => (
          <button key={k} onClick={() => setMode(k)} className={`rounded px-3 py-1 ${mode === k ? 'bg-[#f5b32f]' : 'bg-white'}`}>{k}</button>
        ))}
      </div>
    </div>
  );
}
