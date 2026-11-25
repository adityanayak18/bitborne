'use client';
/**
 * Crisp HTML labels pinned to points in the 3D world (island names, house numbers, the
 * hero's name…).
 *
 * drei's <Html> gives every label its own React root and inserts/removes its DOM node by hand;
 * with React 19 that clean-up can run out of order when a screen changes and throws
 * "removeChild … not a child of this node". Here the label content is handed out of the 3D
 * scene through a tiny "tunnel" store and rendered by the page's normal React tree inside
 * <LabelLayer>, so React owns every node. The 3D side only moves each label every frame.
 */
import { useFrame } from '@react-three/fiber';
import { createContext, useContext, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { create, type StoreApi, type UseBoundStore } from 'zustand';

interface Entry { node: ReactNode; el: { current: HTMLDivElement | null }; interactive: boolean }
type Tunnel = UseBoundStore<StoreApi<{ entries: Record<string, Entry> }>>;

export function createLabelTunnel(): Tunnel {
  return create(() => ({ entries: {} as Record<string, Entry> }));
}

const TunnelCtx = createContext<Tunnel | null>(null);
export const LabelTunnelProvider = TunnelCtx.Provider;

/** Where the labels are drawn: put it next to the <Canvas>, covering the same area. */
export function LabelLayer({ tunnel }: { tunnel: Tunnel }) {
  const entries = tunnel(s => s.entries);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Object.entries(entries).map(([id, e]) => (
        <div key={id} ref={el => { e.el.current = el; }} style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', willChange: 'transform', pointerEvents: e.interactive ? 'auto' : 'none' }}>
          {e.node}
        </div>
      ))}
    </div>
  );
}

const v = new THREE.Vector3();
const camPos = new THREE.Vector3();

interface LabelProps {
  position?: [number, number, number];
  /** Scale with distance like a sign in the world (same meaning as drei's distanceFactor). */
  distanceFactor?: number;
  /** Highest z-index a label gets (nearest to the camera). */
  zMax?: number;
  /** Content has buttons the player can press. */
  interactive?: boolean;
  children: ReactNode;
}

export function Label({ position = [0, 0, 0], distanceFactor, zMax = 30, interactive = false, children }: LabelProps) {
  const tunnel = useContext(TunnelCtx);
  const id = useId();
  const group = useRef<THREE.Group>(null);
  const el = useRef<{ current: HTMLDivElement | null }>({ current: null }).current;

  // Hand the content to the layer (and take it back when this label goes away).
  useLayoutEffect(() => {
    if (!tunnel) return;
    tunnel.setState(s => ({ entries: { ...s.entries, [id]: { node: children, el, interactive } } }));
  }, [tunnel, id, children, el, interactive]);
  useLayoutEffect(() => () => {
    if (!tunnel) return;
    tunnel.setState(s => { const next = { ...s.entries }; delete next[id]; return { entries: next }; });
  }, [tunnel, id]);

  useFrame(({ camera, size }) => {
    const div = el.current, g = group.current;
    if (!div || !g) return;
    g.getWorldPosition(v);
    camera.getWorldPosition(camPos);
    const dist = v.distanceTo(camPos);
    v.project(camera);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3) { div.style.visibility = 'hidden'; return; }
    const x = (v.x * 0.5 + 0.5) * size.width, y = (-v.y * 0.5 + 0.5) * size.height;
    let scale = 1;
    if (distanceFactor && (camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
      scale = distanceFactor / (2 * Math.tan(fov / 2) * dist);
    }
    div.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`;
    div.style.zIndex = String(Math.max(0, Math.round(zMax * (1 - Math.min(1, dist / 900)))));
    div.style.visibility = 'visible';
  });

  return <group ref={group} position={position} />;
}
