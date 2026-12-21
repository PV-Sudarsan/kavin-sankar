'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, RoundedBox, SpotLight } from '@react-three/drei';
import * as THREE from 'three';
import { site } from '@/content/site';
import { drawTool, makeCanvas, palette } from '@/lib/draw';
import { FLOOR_Y, MONOLITH, MONOLITH_POS } from '@/lib/layout';
import { ease, env, near, smooth, useCanvasTexture } from './shared';

/**
 * The light inside the glass: a lavender leak from above and a thin frame.
 * The background is clear, so the name standing behind the slab reads through it.
 */
function useCoreTexture() {
  return useCanvasTexture(() => {
    const w = 540;
    const h = 1000;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    const r = ctx.createRadialGradient(w * 0.5, 0, 10, w * 0.5, 0, h * 0.75);
    r.addColorStop(0, 'rgba(185,164,255,0.5)');
    r.addColorStop(0.5, 'rgba(185,164,255,0.08)');
    r.addColorStop(1, 'rgba(185,164,255,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
    const b = ctx.createLinearGradient(0, h * 0.7, 0, h);
    b.addColorStop(0, 'rgba(8,6,15,0)');
    b.addColorStop(1, 'rgba(8,6,15,0.55)');
    ctx.fillStyle = b;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.strokeStyle = 'rgba(222,212,255,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, w - 80, h - 80);
    return c;
  }, []);
}

// Two-letter marks on tinted tiles, not the products' logos.
const TOOL_STYLE: Record<string, { mark: string; color: string }> = {
  Figma: { mark: 'Fi', color: '#2A2A33' },
  FigJam: { mark: 'Fj', color: '#5B2BB5' },
  Framer: { mark: 'Fr', color: '#1B1B2E' },
  'Adobe Photoshop': { mark: 'Ps', color: '#1F4FA8' },
  'Adobe Illustrator': { mark: 'Ai', color: '#9A5A00' },
  'Adobe Premiere Pro': { mark: 'Pr', color: '#4B2A9A' },
  ChatGPT: { mark: 'Gp', color: '#0E6F58' },
  Claude: { mark: 'Cl', color: '#7A4A33' },
  Gemini: { mark: 'Ge', color: '#2F55B5' },
  'Google AI Studio': { mark: 'As', color: '#24407E' },
  'Figma Make': { mark: 'Fm', color: '#6A2BB8' },
  'Claude Code': { mark: 'Cc', color: '#5A3A2A' },
};

function ToolTile({ name, index, total }: { name: string; index: number; total: number }) {
  const s = TOOL_STYLE[name] ?? { mark: name.slice(0, 2), color: '#2A2A33' };
  const tex = useCanvasTexture(() => drawTool(s.mark, name, s.color), [name]);
  const ref = useRef<THREE.Mesh>(null);
  const camera = useThree((st) => st.camera);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const show = smooth(0.35, 0.85, env.t) * (1 - smooth(1.5, 2.1, env.t));
    const ring = index % 2;
    const a = (index / total) * Math.PI * 2 + state.clock.elapsedTime * (ring ? -0.09 : 0.12);
    const radius = (ring ? 3.7 : 2.9) + 0.5 * (1 - show);
    m.position.set(Math.cos(a) * radius, MONOLITH_POS[1] + (ring ? 1.3 : -0.2) + Math.sin(a * 2 + index) * 0.4, Math.sin(a) * radius);
    m.scale.setScalar(Math.max(show, 0.0001));
    m.visible = show > 0.001;
    m.quaternion.copy(camera.quaternion);
  });
  return (
    <mesh ref={ref}>
      <planeGeometry args={[0.78, 0.78]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

const portraitVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Kavin, set into the glass. A scan line draws him in from the waist up during the
// cold open, a lavender rim light traces his silhouette from behind, and the waist
// cut dissolves into the light leak. All terms are bounded, so no NaN reaches bloom.
const portraitFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uReady;
uniform float uReveal;
uniform float uLight;
uniform float uMirror;
uniform vec2 uTexel;
uniform vec3 uGlow;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uMap, vUv);
  vec2 o = uTexel * 7.0;
  // rim: how much of the neighbourhood toward the back light is empty
  float n = min(min(texture2D(uMap, vUv + vec2(-o.x, o.y)).a, texture2D(uMap, vUv + vec2(o.x, o.y)).a),
                min(texture2D(uMap, vUv + vec2(-o.x * 1.6, 0.0)).a, texture2D(uMap, vUv + vec2(o.x * 1.6, 0.0)).a));
  float rim = clamp(c.a - n, 0.0, 1.0);
  float edge = uReveal * 1.25 - 0.1;
  float shown = 1.0 - smoothstep(edge - 0.05, edge, vUv.y);
  float d = (vUv.y - edge) * 40.0;
  float scan = exp(-d * d) * step(0.001, uReveal) * step(uReveal, 0.999) * c.a;
  float waist = smoothstep(0.0, 0.2, vUv.y);
  vec3 grade = c.rgb * mix(vec3(0.78, 0.74, 0.9), vec3(1.02, 1.0, 1.06), 0.35 + 0.65 * vUv.y) * uLight;
  vec3 col = grade + uGlow * (rim * 2.6 + scan * 3.0);
  float fade = mix(1.0, 0.35 * (1.0 - 0.6 * vUv.y), uMirror);
  float a = (c.a * shown * waist + scan) * fade * uReady;
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;

// the cut-out's proportions (926 x 1233), and its size on the slab face
const PORTRAIT_W = MONOLITH.w * 0.93;
const PORTRAIT_H = (PORTRAIT_W * 1233) / 926;
const PORTRAIT_Y = -MONOLITH.h / 2 + 0.18 + PORTRAIT_H / 2;

function usePortraitMaterials() {
  const mats = useMemo(() => {
    const uniforms = {
      uMap: { value: null as THREE.Texture | null },
      uReady: { value: 0 },
      uReveal: { value: 0 },
      uLight: { value: 1 },
      uMirror: { value: 0 },
      uTexel: { value: new THREE.Vector2(1 / 926, 1 / 1233) },
      uGlow: { value: new THREE.Color(palette.glow) },
    };
    const make = (mirror: boolean) =>
      new THREE.ShaderMaterial({
        vertexShader: portraitVert,
        fragmentShader: portraitFrag,
        uniforms: { ...THREE.UniformsUtils.clone(uniforms), uMirror: { value: mirror ? 1 : 0 } },
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });
    return [make(false), make(true)] as const;
  }, []);
  useEffect(() => {
    const tex = new THREE.TextureLoader().load(site.portrait, () => mats.forEach((m) => (m.uniforms.uReady.value = 1)));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    mats.forEach((m) => (m.uniforms.uMap.value = tex));
    return () => {
      tex.dispose();
      mats.forEach((m) => m.dispose());
    };
  }, [mats]);
  return mats;
}

export function Monolith({ full, rich }: { full: boolean; rich: boolean }) {
  const [portraitMat, portraitMirror] = usePortraitMaterials();
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const haloMat = useRef<THREE.MeshBasicMaterial>(null);
  const coreTex = useCoreTexture();
  const coreMat = useMemo(() => new THREE.MeshBasicMaterial({ map: coreTex, toneMapped: false, side: THREE.DoubleSide, transparent: true, depthWrite: false }), [coreTex]);
  useEffect(() => () => coreMat.dispose(), [coreMat]);
  const mirror = useRef<THREE.Group>(null);
  const haloColor = new THREE.Color(palette.glow);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const g = group.current;
    if (g) {
      // rises out of the floor during the cold open, then turns slowly
      g.position.y = MONOLITH_POS[1] - (1 - ease(env.intro * 1.3 - 0.15)) * 5.2;
      g.rotation.y = Math.sin(time * 0.18) * 0.32 + state.pointer.x * 0.12 + smooth(0.2, 1, env.t) * 0.5;
    }
    if (halo.current && haloMat.current) {
      const draw = ease(env.intro * 1.6 - 0.7);
      halo.current.scale.setScalar(0.6 + 0.4 * draw);
      haloMat.current.color.copy(haloColor).multiplyScalar(3.2 * draw * (0.25 + 0.75 * near(0, 2.2)) + 0.0001);
    }
    const flicker = env.intro < 1 ? 0.75 + 0.25 * Math.sin(time * 37) * Math.sin(time * 11) : 1;
    coreMat.color.setScalar((0.25 + 1.05 * ease(env.intro * 1.4 - 0.4)) * flicker);
    const reveal = ease(env.intro * 1.5 - 0.45);
    portraitMat.uniforms.uReveal.value = reveal;
    portraitMat.uniforms.uLight.value = (0.55 + 0.5 * ease(env.intro * 1.4 - 0.4)) * flicker + env.flood * 0.25;
    portraitMirror.uniforms.uReveal.value = reveal;
    portraitMirror.uniforms.uLight.value = portraitMat.uniforms.uLight.value * 0.4;
    if (g && mirror.current) {
      mirror.current.position.y = 2 * FLOOR_Y - g.position.y;
      mirror.current.rotation.y = g.rotation.y;
    }
  });

  return (
    <group position={[MONOLITH_POS[0], 0, MONOLITH_POS[2]]}>
      <group ref={group} position={[0, MONOLITH_POS[1], 0]}>
        <RoundedBox args={[MONOLITH.w, MONOLITH.h, MONOLITH.d]} radius={0.1} smoothness={6}>
          {full ? (
            <MeshTransmissionMaterial
              samples={rich ? 6 : 3}
              resolution={rich ? 512 : 256}
              thickness={0.9}
              roughness={0.08}
              ior={1.45}
              chromaticAberration={0.08}
              anisotropicBlur={0.15}
              distortion={0.12}
              distortionScale={0.4}
              temporalDistortion={0.05}
              color="#E4DCFF"
              backside={false}
            />
          ) : (
            <meshPhysicalMaterial color="#2E2652" roughness={0.12} metalness={0.2} clearcoat={1} transparent opacity={0.32} depthWrite={false} />
          )}
        </RoundedBox>
        {/* brushed metal caps, top and bottom of the glass */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, (s * MONOLITH.h) / 2, 0]}>
            <boxGeometry args={[MONOLITH.w + 0.04, 0.07, MONOLITH.d + 0.04]} />
            <meshStandardMaterial color="#BDB5CE" metalness={1} roughness={0.32} />
          </mesh>
        ))}
        {/* the title card sits on the glass face, crisp, with the glass glowing behind it */}
        <mesh material={coreMat} position={[0, 0, MONOLITH.d / 2 + 0.004]}>
          <planeGeometry args={[MONOLITH.w * 0.84, MONOLITH.h * 0.88]} />
        </mesh>
        <mesh material={portraitMat} position={[0, PORTRAIT_Y, MONOLITH.d / 2 + 0.012]}>
          <planeGeometry args={[PORTRAIT_W, PORTRAIT_H]} />
        </mesh>
      </group>
      {/* the core's reflection in the wet floor */}
      <group ref={mirror} scale={[1, -1, 1]}>
        <mesh material={coreMat}>
          <planeGeometry args={[MONOLITH.w * 0.84, MONOLITH.h * 0.88]} />
        </mesh>
        <mesh material={portraitMirror} position={[0, PORTRAIT_Y, MONOLITH.d / 2 + 0.012]}>
          <planeGeometry args={[PORTRAIT_W, PORTRAIT_H]} />
        </mesh>
      </group>
      {site.tools.map((t, i) => (
        <ToolTile key={t.name} name={t.name} index={i} total={site.tools.length} />
      ))}
      {/* stepped plinth with a lit reveal under the upper step */}
      <mesh position={[0, FLOOR_Y + 0.07, 0]}>
        <boxGeometry args={[MONOLITH.w + 2.2, 0.14, 2.4]} />
        <meshStandardMaterial color="#0F1016" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.15, 0]}>
        <boxGeometry args={[MONOLITH.w + 1.5, 0.02, 1.72]} />
        <meshBasicMaterial color="#B9A4FF" toneMapped={false} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.23, 0]}>
        <boxGeometry args={[MONOLITH.w + 1.4, 0.14, 1.6]} />
        <meshStandardMaterial color="#14151C" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* halo ring behind */}
      <mesh ref={halo} position={[0, MONOLITH_POS[1] + 0.3, -1.6]}>
        <torusGeometry args={[3.5, 0.022, 16, 160]} />
        <meshBasicMaterial ref={haloMat} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Key and rim light on the monolith, with visible beams through the haze. */
export function HeroLights({ full }: { full: boolean }) {
  const key = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.SpotLight>(null);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const lights = [key.current, rim.current];
    for (const l of lights) {
      if (!l) continue;
      l.target.position.set(MONOLITH_POS[0], MONOLITH_POS[1], MONOLITH_POS[2]);
      scene.add(l.target);
    }
    return () => {
      for (const l of lights) if (l) scene.remove(l.target);
    };
  }, [scene]);
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    // the key light stutters on like an old studio lamp
    const on = env.intro < 0.35 ? (Math.sin(time * 41) > 0.2 ? env.intro * 2 : 0.05) : 1;
    const presence = 0.35 + 0.65 * near(0.5, 2.4);
    if (key.current) key.current.intensity = 220 * on * presence;
    if (rim.current) rim.current.intensity = 160 * ease(env.intro * 1.5 - 0.5) * presence;
  });
  return (
    <>
      <SpotLight
        ref={key}
        position={[-5, 9, 5]}
        color="#B9A4FF"
        angle={0.42}
        penumbra={0.85}
        distance={26}
        decay={1.6}
        attenuation={13}
        anglePower={5}
        opacity={full ? 0.5 : 0.35}
        radiusTop={0.1}
        radiusBottom={4}
      />
      <SpotLight
        ref={rim}
        position={[6, 7, -6]}
        color="#7B5CFF"
        angle={0.5}
        penumbra={1}
        distance={24}
        decay={1.6}
        attenuation={10}
        anglePower={4}
        opacity={full ? 0.3 : 0.2}
        radiusTop={0.1}
        radiusBottom={4}
      />
    </>
  );
}
