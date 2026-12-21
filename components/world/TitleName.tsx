'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { site } from '@/content/site';
import { fontFamily, makeCanvas } from '@/lib/draw';
import { FLOOR_Y, MONOLITH } from '@/lib/layout';
import { ease, env, near } from './shared';

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// The name is set in the dark and lit from above. It resolves left to right
// behind a hot edge of light, and brightens wherever the pointer's torch falls.
const frag = /* glsl */ `
uniform sampler2D uMap;
uniform float uReveal;
uniform float uOpacity;
uniform float uAspect;
uniform float uTorch;
uniform vec2 uPointer;
uniform float uMirror;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(uMap, vUv);
  float edge = uReveal * 1.3 - 0.15;
  float shown = 1.0 - smoothstep(edge - 0.12, edge, vUv.x);
  float d = (vUv.x - edge) * 14.0;
  float hot = exp(-d * d) * step(0.001, uReveal) * step(uReveal, 0.999);
  vec2 p = (vUv - uPointer) * vec2(uAspect, 1.0);
  float torch = exp(-dot(p, p) * 1.6) * uTorch;
  float top = mix(0.22, 0.98, vUv.y * vUv.y);
  vec3 col = vec3(0.95, 0.93, 1.0) * (top + torch * 0.75) + vec3(0.62, 0.48, 1.0) * (hot * 2.4 + torch * 0.25);
  // the reflection fades as it runs away from the floor line
  float fade = mix(1.0, (1.0 - vUv.y) * (1.0 - vUv.y) * 0.6, uMirror);
  float a = t.a * max(shown, hot) * uOpacity * fade;
  gl_FragColor = vec4(col, a);
}`;

/** Kavin's name as the title of the film, standing in the hall behind the glass. */
export function TitleName() {
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const wide = size.width / Math.max(size.height, 1) > 1.1;

  const { texture, aspect } = useMemo(() => {
    const words = site.name.toUpperCase().split(' ');
    const lines = wide ? [words.join(' ')] : words;
    const px = 360;
    const font = `800 ${px}px ${fontFamily('display')}`;
    const probe = makeCanvas(8, 8).getContext('2d')!;
    probe.font = font;
    const tw = Math.max(...lines.map((l) => probe.measureText(l).width));
    const lineH = px * 0.86;
    const w = Math.ceil(tw + px * 0.2);
    const h = Math.ceil(lineH * lines.length + px * 0.18);
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.font = font;
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    lines.forEach((l, i) => ctx.fillText(l, w / 2, px * 0.06 + lineH * (i + 1) - px * 0.04));
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    return { texture: t, aspect: w / h };
  }, [wide]);
  useEffect(() => () => texture.dispose(), [texture]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          uMap: { value: texture },
          uReveal: { value: 0 },
          uOpacity: { value: 1 },
          uAspect: { value: aspect },
          uTorch: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uMirror: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [texture, aspect],
  );
  const mirrorMat = useMemo(() => {
    const m = material.clone();
    m.uniforms = THREE.UniformsUtils.clone(material.uniforms);
    m.uniforms.uMap.value = texture;
    m.uniforms.uMirror.value = 1;
    return m;
  }, [material, texture]);
  useEffect(
    () => () => {
      material.dispose();
      mirrorMat.dispose();
    },
    [material, mirrorMat],
  );

  // set behind the glass slab, so the middle of the name is seen through it, refracted
  const width = wide ? 13.2 : 6.6;
  const height = width / aspect;
  const z = -3.4;
  const y = FLOOR_Y + MONOLITH.h * 0.6;

  const plane = useRef<THREE.Mesh>(null);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const moved = useRef(false);
  useEffect(() => {
    const on = () => (moved.current = true);
    window.addEventListener('pointermove', on, { once: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);

  useFrame((state, dt) => {
    const u = material.uniforms;
    const m = mirrorMat.uniforms;
    u.uReveal.value = ease(env.intro * 1.35 - 0.3);
    u.uOpacity.value = near(0, 0.85);
    if (plane.current) {
      ray.setFromCamera(state.pointer, camera);
      const hit = ray.intersectObject(plane.current, false)[0];
      if (hit?.uv) u.uPointer.value.lerp(hit.uv, Math.min(dt * 6, 1));
      const want = moved.current && hit ? 1 : 0;
      u.uTorch.value += (want - u.uTorch.value) * Math.min(dt * 3, 1);
    }
    m.uReveal.value = u.uReveal.value;
    m.uOpacity.value = u.uOpacity.value * 0.5;
    m.uTorch.value = 0;
  });

  return (
    <group position={[0, 0, z]}>
      <mesh ref={plane} material={material} position={[0, y, 0]}>
        <planeGeometry args={[width, height]} />
      </mesh>
      <mesh material={mirrorMat} position={[0, 2 * FLOOR_Y - y, 0]} scale={[1, -1, 1]}>
        <planeGeometry args={[width, height]} />
      </mesh>
    </group>
  );
}
