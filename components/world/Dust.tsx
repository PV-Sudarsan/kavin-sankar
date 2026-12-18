'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vTwinkle;
  void main() {
    vec3 p = position;
    // slow drift, each mote on its own phase
    p.x += sin(uTime * 0.11 + aSeed * 6.28) * 0.6;
    p.y += sin(uTime * 0.07 + aSeed * 12.1) * 0.45;
    p.z += cos(uTime * 0.09 + aSeed * 3.7) * 0.6;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed) * (8.0 / max(-mv.z, 0.5));
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
  }
`;

// Soft round mote. Every term is bounded: no division, no pow of a negative base,
// so no Inf or NaN can reach the bloom pass.
const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.0, 1.0, d);
    a *= a;
    gl_FragColor = vec4(uColor, a * uOpacity * vTwinkle);
  }
`;

/** Dust hanging in the light: the haze made visible. */
export function Dust({ count, size, opacity, color, scale, position }: { count: number; size: number; opacity: number; color: string; scale: [number, number, number]; position: [number, number, number] }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    // deterministic scatter so every visit looks the same
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * scale[0];
      pos[i * 3 + 1] = (rnd() - 0.5) * scale[1];
      pos[i * 3 + 2] = (rnd() - 0.5) * scale[2];
      seed[i] = rnd();
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count, scale]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSize: { value: size }, uPixelRatio: { value: 1 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } }),
    [size, color, opacity],
  );
  useFrame(({ clock, gl }) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = clock.elapsedTime;
    mat.current.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });
  return (
    <points geometry={geometry} position={position} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
