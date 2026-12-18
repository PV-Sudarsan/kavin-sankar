'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Dust } from './Dust';
import { GroundFog } from './GroundFog';
import * as THREE from 'three';
import { FLOOR_Y, HALL_END_Z, WRITING_POS } from '@/lib/layout';
import { env, smooth } from './shared';

const HALL_MID = (WRITING_POS[2] + 12) / 2;
const HALL_LEN = Math.abs(WRITING_POS[2]) + 60;

/** The hall itself: wet black floor (reflections are mirrored copies below it), haze, dust in the light, runway lamps. */
export function Stage({ full, rich }: { full: boolean; rich: boolean }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, HALL_MID]}>
        <planeGeometry args={[80, HALL_LEN]} />
        {/* glossy and slightly see-through: mirrored copies of the lit objects sit beneath it */}
        <meshStandardMaterial color="#090A11" roughness={0.22} metalness={0.55} transparent opacity={full ? 0.84 : 0.88} />
      </mesh>
      <Runway />
      <GroundFog y={FLOOR_Y} width={60} length={HALL_LEN} z={HALL_MID} layers={rich ? 2 : 1} />
      <Dust
        count={full ? 420 : 160}
        scale={[22, 9, HALL_LEN * 0.8]}
        position={[0, FLOOR_Y + 4.5, HALL_MID]}
        size={full ? 2.2 : 3}
        opacity={0.5}
        color="#FFD9B0"
      />
      {/* reflections for glass and metal, built from light panels, nothing downloaded */}
      <Environment resolution={256} frames={1} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={3} color="#FFB36B" position={[-6, 4, 4]} scale={[4, 10, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#6F8BFF" position={[7, 3, -4]} scale={[3, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.6} color="#FFFFFF" position={[0, 8, 0]} scale={4} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#AFC0FF" position={[0, -3, 8]} scale={[12, 2, 1]} />
      </Environment>
    </>
  );
}

/** Two rows of small floor lamps leading down the hall; they come on in sequence. */
function Runway() {
  const count = Math.floor((Math.abs(HALL_END_Z) + 34) / 4);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const base = useMemo(() => new THREE.Color('#FFB36B').multiplyScalar(2.6), []);
  const color = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      for (let s = 0; s < 2; s++) {
        tmp.position.set(s ? 6.5 : -6.5, FLOOR_Y + 0.01, 6 - i * 4);
        tmp.rotation.set(-Math.PI / 2, 0, 0);
        tmp.updateMatrix();
        m.setMatrixAt(i * 2 + s, tmp.matrix);
        m.setColorAt(i * 2 + s, base);
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count, tmp, base]);

  useFrame(() => {
    const m = mesh.current;
    if (!m || !m.instanceColor) return;
    // lamps light up from the camera outward during the cold open
    for (let i = 0; i < count; i++) {
      const on = smooth(i * 0.035, i * 0.035 + 0.15, env.intro * 1.6 - 0.3);
      color.copy(base).multiplyScalar(0.15 + 0.85 * on);
      m.setColorAt(i * 2, color);
      m.setColorAt(i * 2 + 1, color);
    }
    m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count * 2]}>
      <planeGeometry args={[0.5, 0.06]} />
      <meshBasicMaterial ref={mat} toneMapped={false} />
    </instancedMesh>
  );
}
