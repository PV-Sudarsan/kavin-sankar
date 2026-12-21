'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { site } from '@/content/site';
import { drawService, drawStep, makeCanvas, palette } from '@/lib/draw';
import { FLOOR_Y, PROCESS_POS, servicePos, STOP_CONTACT, STOP_PROCESS, STOP_SERVICES } from '@/lib/layout';
import { env, smooth, useCanvasTexture } from './shared';

const glow = new THREE.Color(palette.glow);

/** A soft round pool of light, for the floor under lit pieces. */
function usePoolTexture() {
  return useCanvasTexture(() => {
    const s = 256;
    const c = makeCanvas(s, s);
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(185,164,255,0.9)');
    g.addColorStop(0.45, 'rgba(185,164,255,0.25)');
    g.addColorStop(1, 'rgba(185,164,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return c;
  }, []);
}

/** 0 to 1 as the camera reaches a piece, holding while it passes, and partly on again for the closing shot. */
function lit(from: number, hold: number) {
  const on = smooth(from, from + 0.4, env.t) * (1 - smooth(hold, hold + 0.6, env.t));
  return Math.max(on, smooth(STOP_CONTACT - 1, STOP_CONTACT, env.t) * 0.55);
}

const BANNER_W = 1.9;
const BANNER_H = (BANNER_W * 1000) / 640;
const BANNER_LIFT = 0.7;

function Banner({ index, pool }: { index: number; pool: THREE.Texture }) {
  const s = site.services.items[index];
  const tex = useCanvasTexture(() => drawService(s.title, s.body, index), [index]);
  const { pos, rotY } = servicePos(index);
  const face = useRef<THREE.MeshBasicMaterial>(null);
  const strip = useRef<THREE.MeshBasicMaterial>(null);
  const floor = useRef<THREE.MeshBasicMaterial>(null);
  const row = Math.floor(index / 2);
  useFrame(() => {
    // the aisle lights row by row, nearest first, and stays lit while the camera walks through it
    const on = lit(STOP_SERVICES - 0.8 + row * 0.14, STOP_SERVICES + 0.9);
    face.current?.color.setScalar(0.4 + 0.68 * on + env.flood * 0.2);
    strip.current?.color.copy(glow).multiplyScalar(0.08 + 3.4 * on);
    if (floor.current) floor.current.opacity = 0.42 * on;
  });
  const top = BANNER_LIFT + BANNER_H;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, BANNER_LIFT + BANNER_H / 2, 0]}>
        <planeGeometry args={[BANNER_W, BANNER_H]} />
        <meshBasicMaterial ref={face} map={tex} toneMapped={false} />
      </mesh>
      {/* backing slab and frame */}
      <mesh position={[0, BANNER_LIFT + BANNER_H / 2, -0.05]}>
        <boxGeometry args={[BANNER_W + 0.1, BANNER_H + 0.1, 0.08]} />
        <meshStandardMaterial color="#2A2148" emissive="#1A1530" emissiveIntensity={0.6} metalness={0.7} roughness={0.38} />
      </mesh>
      <mesh position={[0, top + 0.07, -0.02]}>
        <boxGeometry args={[BANNER_W + 0.1, 0.035, 0.12]} />
        <meshBasicMaterial ref={strip} toneMapped={false} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * (BANNER_W / 2 - 0.15), BANNER_LIFT / 2, -0.05]}>
          <boxGeometry args={[0.06, BANNER_LIFT, 0.06]} />
          <meshStandardMaterial color="#BDB5CE" metalness={1} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.012, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 2]} />
        <meshBasicMaterial ref={floor} map={pool} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Act III, the craft: six lit banners form an aisle the camera walks down on its way to the work. */
export function ServicesAisle() {
  const pool = usePoolTexture();
  return (
    <group position={[0, FLOOR_Y, 0]}>
      {site.services.items.map((s, i) => (
        <Banner key={s.title} index={i} pool={pool} />
      ))}
    </group>
  );
}

const STEP = { w: 2.2, d: 1.8, rise: 0.34 };
const CARD_W = 1.5;
const CARD_H = (CARD_W * 700) / 560;

function Step({ index, pool }: { index: number; pool: THREE.Texture }) {
  const s = site.process.steps[index];
  const tex = useCanvasTexture(() => drawStep(index + 1, s.title, s.line), [index]);
  const edge = useRef<THREE.MeshBasicMaterial>(null);
  const card = useRef<THREE.MeshBasicMaterial>(null);
  const floor = useRef<THREE.MeshBasicMaterial>(null);
  const h = STEP.rise * (index + 1);
  const x = (index - (site.process.steps.length - 1) / 2) * 2.05;
  const z = -index * 0.9;
  useFrame(() => {
    // the steps light in order, one after another, like a path being walked
    const on = lit(STOP_PROCESS - 0.85 + index * 0.13, STOP_PROCESS + 0.6);
    edge.current?.color.copy(glow).multiplyScalar(0.06 + 3.6 * on);
    card.current?.color.setScalar(0.15 + 0.9 * on);
    if (floor.current) floor.current.opacity = 0.5 * on;
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[STEP.w, h, STEP.d]} />
        <meshStandardMaterial color="#16122A" metalness={0.35} roughness={0.55} />
      </mesh>
      {/* the lit nosing along the front of the tread */}
      <mesh position={[0, h + 0.005, STEP.d / 2 - 0.02]}>
        <boxGeometry args={[STEP.w, 0.03, 0.04]} />
        <meshBasicMaterial ref={edge} toneMapped={false} />
      </mesh>
      <mesh position={[0, h + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[STEP.w * 1.1, STEP.d * 1.1]} />
        <meshBasicMaterial ref={floor} map={pool} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position={[0, h + 0.25 + CARD_H / 2, -0.2]} rotation={[0, -0.2, 0]}>
        <planeGeometry args={[CARD_W, CARD_H]} />
        <meshBasicMaterial ref={card} map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Act V, the method: a staircase of six steps, lit in the order they are taken. */
export function ProcessStairs() {
  const pool = usePoolTexture();
  return (
    <group position={PROCESS_POS}>
      {site.process.steps.map((s, i) => (
        <Step key={s.title} index={i} pool={pool} />
      ))}
    </group>
  );
}
