'use client';
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vert = /* glsl */ `
varying vec3 vWorld;
varying float vDist;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vec4 mv = viewMatrix * w;
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

// Slow low-lying haze: two octaves of drifting value noise, warped by a third,
// tinted warm where it passes over the runway lamps. Only bounded math here:
// an Inf or NaN would be spread across the frame by the bloom pass.
const frag = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform float uScale;
uniform vec3 uCold;
uniform vec3 uWarm;
varying vec3 vWorld;
varying float vDist;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
void main() {
  vec2 p = vWorld.xz * uScale + vec2(uTime * 0.035, uTime * 0.02);
  float warp = fbm(p * 0.6 - vec2(uTime * 0.015, 0.0));
  float n = fbm(p + warp * 1.6);
  float a = smoothstep(0.38, 0.82, n);
  // fade with distance, so the far hall dissolves into the dark instead of a hard sheet
  a *= exp(-max(vDist - 4.0, 0.0) * 0.045) * smoothstep(0.5, 3.0, vDist);
  float lamp = abs(abs(vWorld.x) - 6.5);
  float warm = exp(-lamp * lamp * 0.35);
  vec3 col = mix(uCold, uWarm, warm * 0.7);
  gl_FragColor = vec4(col, clamp(a * uOpacity, 0.0, 1.0));
}`;

/** Haze that lies on the wet floor and drifts down the hall. */
export function GroundFog({ y, width, length, z, layers = 2 }: { y: number; width: number; length: number; z: number; layers?: number }) {
  const mats = useMemo(
    () =>
      Array.from({ length: layers }, (_, i) => {
        return new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          uniforms: {
            uTime: { value: i * 37 },
            uOpacity: { value: i === 0 ? 0.34 : 0.18 },
            uScale: { value: i === 0 ? 0.11 : 0.07 },
            uCold: { value: new THREE.Color('#5A6290') },
            uWarm: { value: new THREE.Color('#FFB36B') },
          },
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        });
      }),
    [layers],
  );
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  useFrame((_, dt) => {
    for (const m of mats) m.uniforms.uTime.value += Math.min(dt, 0.1);
  });
  return (
    <>
      {mats.map((m, i) => (
        <mesh key={i} material={m} rotation={[-Math.PI / 2, 0, 0]} position={[0, y + 0.18 + i * 0.55, z]} renderOrder={2}>
          <planeGeometry args={[width, length]} />
        </mesh>
      ))}
    </>
  );
}
