'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { site } from '@/content/site';
import { drawDoc, drawRole, palette } from '@/lib/draw';
import { EXPERIENCE_POS, FLOOR_Y, STOP_CONTACT, STOP_EXPERIENCE, STOP_WRITING, WRITING_POS } from '@/lib/layout';
import { env, smooth, useCanvasTexture } from './shared';

const amber = new THREE.Color(palette.amber);

/** Experience: a plinth per role, lit one after another as you arrive. */
function Plinth({ index, position }: { index: number; position: [number, number, number] }) {
  const tex = useCanvasTexture(() => drawRole(site.experience[index], index), [index]);
  const ring = useRef<THREE.MeshBasicMaterial>(null);
  const card = useRef<THREE.MeshBasicMaterial>(null);
  const beam = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const on = Math.max(smooth(STOP_EXPERIENCE - 0.7 + index * 0.22, STOP_EXPERIENCE - 0.45 + index * 0.22, env.t), smooth(STOP_CONTACT - 1, STOP_CONTACT, env.t));
    if (ring.current) ring.current.color.copy(amber).multiplyScalar(0.08 + 3 * on);
    if (card.current) card.current.opacity = 0.15 + 0.85 * on;
    if (beam.current) beam.current.opacity = 0.055 * on;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.95, 1.05, 1.1, 64]} />
        <meshStandardMaterial color="#101118" metalness={0.92} roughness={0.26} />
      </mesh>
      <mesh position={[0, 1.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.9, 64]} />
        <meshBasicMaterial ref={ring} toneMapped={false} />
      </mesh>
      {/* soft column of light rising from the plinth */}
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 4.2, 48, 1, true]} />
        <meshBasicMaterial ref={beam} color="#FFB36B" transparent opacity={0} depthWrite={false} side={THREE.FrontSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <Float speed={0.8} floatIntensity={0.25} rotationIntensity={0.06}>
        <mesh position={[0, 2.6, 0]} rotation={[0, 0.12, 0]}>
          <planeGeometry args={[2.7, 1.56]} />
          <meshBasicMaterial ref={card} map={tex} transparent toneMapped={false} />
        </mesh>
      </Float>
    </group>
  );
}

export function ExperienceChapter() {
  // a row read left to right in time, each a step further back
  return (
    <group position={[EXPERIENCE_POS[0], FLOOR_Y, EXPERIENCE_POS[2]]}>
      {site.experience.map((_, i) => (
        <Plinth key={i} index={i} position={[(i - (site.experience.length - 1) / 2) * 3.4 + 2.2, 0, -1.5 - i * 1.5]} />
      ))}
    </group>
  );
}

function Page({ index, position, rotation }: { index: number; position: [number, number, number]; rotation: number }) {
  const p = site.posts[index];
  const date = new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const tex = useCanvasTexture(() => drawDoc(p.title, `${date}, ${p.readMinutes} min read`), [index]);
  return (
    <Float speed={0.7} floatIntensity={0.3} rotationIntensity={0.05}>
      <group position={position} rotation={[0, rotation, 0]}>
        <mesh>
          <planeGeometry args={[2.1, 2.72]} />
          <meshStandardMaterial map={tex} roughness={0.85} metalness={0} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={0.06} />
        </mesh>
      </group>
    </Float>
  );
}

/** Writing: printed pages hanging in a pool of light. */
export function WritingChapter() {
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 22 * Math.max(smooth(STOP_WRITING - 0.8, STOP_WRITING - 0.1, env.t), 0.2);
  });
  return (
    <group position={[WRITING_POS[0], FLOOR_Y, WRITING_POS[2]]}>
      {site.posts.map((p, i) => {
        const x = (i - (site.posts.length - 1) / 2) * 2.5;
        return <Page key={p.slug} index={i} position={[x, 2.4 + (i % 2) * 0.25, (i % 2) * 0.6]} rotation={x < 0 ? 0.2 : -0.2} />;
      })}
      <pointLight ref={light} position={[-2.5, 4.5, 3]} color="#FFD2A6" distance={14} decay={1.6} intensity={0} />
    </group>
  );
}
