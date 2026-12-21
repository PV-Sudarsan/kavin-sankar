'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Beam } from './Beam';
import * as THREE from 'three';
import { site, type Project } from '@/content/site';

const sitesSlug = (i: number) => site.projects[i].slug;
import { drawScreen, makeCanvas, SCREEN } from '@/lib/draw';
import { FLOOR_Y, screenSize, STOP_CONTACT } from '@/lib/layout';
import { blip } from '@/lib/audio';
import { Label } from './Label';
import { env, near, screens, setHover, smooth } from './shared';
import { useStore } from '@/lib/store';
import { swell } from '@/lib/audio';

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Wireframe resolves into the finished screen behind a scan line; then a
// specular glint sweeps across the glass, the way light catches a display.
const frag = /* glsl */ `
uniform sampler2D uWire;
uniform sampler2D uColor;
uniform float uReveal;
uniform float uSweep;
uniform float uGlow;
uniform vec3 uLine;
varying vec2 vUv;
void main() {
  float y = 1.0 - vUv.y;
  float edge = uReveal * 1.08 - 0.04;
  float m = 1.0 - smoothstep(edge - 0.008, edge + 0.008, y);
  vec4 c = mix(texture2D(uWire, vUv), texture2D(uColor, vUv), m);
  float scanning = step(0.001, uReveal) * step(uReveal, 0.999);
  float band = (1.0 - smoothstep(0.0, 0.005, abs(y - edge))) * scanning;
  c.rgb += uLine * band * 2.5;
  float g = (vUv.x * 0.8 + y * 0.45 - uSweep) * 9.0; // pow() of a negative base is NaN in GLSL
  float glint = exp(-g * g) * 0.22;
  c.rgb += vec3(glint);
  c.rgb *= uGlow;
  gl_FragColor = vec4(c.rgb, 1.0);
  #include <colorspace_fragment>
}`;

// The screen's colour spilling onto the wet floor in front of it.
const spillFrag = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  // brightest at the back edge, under the screen, falling off toward the aisle
  vec2 p = (vUv - vec2(0.5, 0.82)) * vec2(2.2, 1.6);
  float a = exp(-dot(p, p) * 4.0) * smoothstep(1.0, 0.8, vUv.y);
  gl_FragColor = vec4(uColor * a * uOpacity, 1.0);
}`;

// where each screen's lamp hangs, and where it points, in the installation's own space
const LAMP: [number, number, number] = [0, 6.5, 2.2];
const AIM: [number, number, number] = [0, -0.4, 0];

/** How lit an installation is: full at its stop, and most of the way in the closing wide shot. */
export function presenceAt(stop: number) {
  return Math.max(near(stop, 1.6), smooth(STOP_CONTACT - 1, STOP_CONTACT, env.t) * 0.8);
}

/**
 * The gallery's spotlights. Every lit surface pays for every light, so instead of
 * one spotlight per screen, three travel with the camera: light k serves the
 * nearest screen whose index is k mod 3, and hands over only when that screen is
 * already dark, so the move is never seen.
 */
export function GalleryLights({ count, firstStop }: { count: number; firstStop: number }) {
  const refs = useRef<(THREE.SpotLight | null)[]>([]);
  useLayoutEffect(() => {
    const ls = refs.current.filter(Boolean) as THREE.SpotLight[];
    const parent = ls[0]?.parent;
    ls.forEach((l) => parent?.add(l.target));
    return () => ls.forEach((l) => parent?.remove(l.target));
  }, []);
  useFrame(() => {
    const f = env.t - firstStop;
    refs.current.forEach((l, k) => {
      if (!l) return;
      let best = -1;
      for (let i = k; i < count; i += 3) if (best < 0 || Math.abs(i - f) < Math.abs(best - f)) best = i;
      const scr = best >= 0 ? screens.get(sitesSlug(best)) : undefined;
      if (!scr?.lamp || !scr.aim) {
        l.intensity = 0;
        return;
      }
      l.position.copy(scr.lamp);
      l.target.position.copy(scr.aim);
      l.intensity = 140 * presenceAt(firstStop + best);
    });
  });
  return (
    <>
      {[0, 1, 2].map((k) => (
        <spotLight
          key={k}
          ref={(el) => {
            refs.current[k] = el;
          }}
          color="#D6C8FF"
          angle={0.5}
          penumbra={0.9}
          distance={14}
          decay={1.5}
          intensity={0}
        />
      ))}
    </>
  );
}

function tex(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** One project as a gallery installation: a lit screen on a stand, under a shaft of light. */
export function Installation({ project, stop, position, full }: { project: Project; stop: number; position: [number, number, number]; full: boolean }) {
  const { w: pw, h: ph } = SCREEN[project.kind];
  const { w, h } = screenSize(project.kind);

  const material = useMemo(() => {
    const wireC = makeCanvas(pw, ph);
    drawScreen(wireC.getContext('2d')!, project, true);
    const colC = makeCanvas(pw, ph);
    drawScreen(colC.getContext('2d')!, project, false);
    return new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uWire: { value: tex(wireC) },
        uColor: { value: tex(colC) },
        uReveal: { value: 0 },
        uSweep: { value: -1 },
        uGlow: { value: 0.35 },
        uLine: { value: new THREE.Color('#B9A4FF') },
      },
      toneMapped: false,
      side: THREE.DoubleSide,
    });
  }, [project, pw, ph]);

  useEffect(() => {
    if (!project.thumbnail) return;
    let alive = true;
    const img = new Image();
    img.onerror = () => console.warn(`Thumbnail failed to load: ${project.thumbnail}`);
    img.onload = () => {
      if (!alive) return;
      const c = makeCanvas(pw, ph);
      const ctx = c.getContext('2d')!;
      const s = Math.max(pw / img.width, ph / img.height);
      ctx.drawImage(img, (pw - img.width * s) / 2, (ph - img.height * s) / 2, img.width * s, img.height * s);
      const old = material.uniforms.uColor.value as THREE.Texture;
      material.uniforms.uColor.value = tex(c);
      old.dispose();
    };
    img.src = project.thumbnail;
    return () => {
      alive = false;
    };
  }, [project.thumbnail, material, pw, ph]);

  const spill = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: spillFrag,
        uniforms: {
          uColor: { value: new THREE.Color(project.palette.primary) },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [project.palette.primary],
  );
  useEffect(() => () => spill.dispose(), [spill]);

  useEffect(
    () => () => {
      (material.uniforms.uWire.value as THREE.Texture).dispose();
      (material.uniforms.uColor.value as THREE.Texture).dispose();
      material.dispose();
    },
    [material],
  );

  const tilt = useRef<THREE.Group>(null);
  const spinG = useRef<THREE.Group>(null);
  const mirrorM = useRef<THREE.Mesh>(null);
  // grab and spin: the screen turns on its stand with the drag, then swings back to face the aisle
  const spin = useRef({
    angle: 0,
    vel: 0,
    dragging: false,
    lastX: 0,
    moved: 0,
  });
  useEffect(() => {
    const s = spin.current;
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.lastX;
      s.lastX = e.clientX;
      s.moved += Math.abs(dx);
      s.angle += dx * 0.011;
      s.vel = dx * 0.011 * 60;
    };
    const up = () => {
      if (!s.dragging) return;
      s.dragging = false;
      delete document.documentElement.dataset.dragging;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);
  const target = useRef({ x: 0, y: 0 });
  const sweepStart = useRef<number | null>(null);
  const beam = useRef<THREE.ShaderMaterial>(null);

  const facingY = position[0] > 0 ? -0.22 : 0.22;
  useEffect(() => {
    const origin = new THREE.Vector3(...position);
    const turn = new THREE.Euler(0, facingY, 0);
    screens.set(project.slug, {
      center: origin.clone(),
      normal: new THREE.Vector3(Math.sin(facingY), 0, Math.cos(facingY)),
      h,
      lamp: new THREE.Vector3(...LAMP).applyEuler(turn).add(origin),
      aim: new THREE.Vector3(...AIM).applyEuler(turn).add(origin),
    });
    return () => {
      screens.delete(project.slug);
    };
  }, [project.slug, position, facingY, h]);

  useFrame((state, dt) => {
    const k = Math.min(dt * 5, 1);
    const u = material.uniforms;
    const reveal = smooth(stop - 0.9, stop - 0.15, env.t);
    u.uReveal.value += (reveal - u.uReveal.value) * k;
    const presence = presenceAt(stop);
    u.uGlow.value += (0.22 + 0.5 * presence - u.uGlow.value) * k;

    // one glint each time the screen finishes resolving
    const time = state.clock.elapsedTime;
    if (u.uReveal.value > 0.97 && sweepStart.current === null) sweepStart.current = time;
    if (u.uReveal.value < 0.5) sweepStart.current = null;
    u.uSweep.value = sweepStart.current === null ? -1 : -0.4 + (time - sweepStart.current) * 1.1;

    spill.uniforms.uOpacity.value = 0.26 * u.uReveal.value * presence;
    if (beam.current) beam.current.uniforms.uOpacity.value = (full ? 0.55 : 0.4) * presence;
    const s = spin.current;
    if (!s.dragging) {
      const d = Math.min(dt, 0.05);
      s.vel += -s.angle * 9 * d;
      s.vel *= Math.exp(-d * 2.6);
      s.angle += s.vel * d;
    }
    if (spinG.current) spinG.current.rotation.y = s.angle;
    if (mirrorM.current) mirrorM.current.rotation.y = s.angle;
    if (tilt.current) {
      tilt.current.rotation.y += (target.current.x * 0.2 - tilt.current.rotation.y) * k;
      tilt.current.rotation.x += (-target.current.y * 0.12 - tilt.current.rotation.x) * k;
    }
  });

  const standH = position[1] - h / 2 - FLOOR_Y;
  const facing = position[0] > 0 ? -0.22 : 0.22; // angle each screen toward the aisle

  return (
    <group position={position} rotation={[0, facing, 0]}>
      <group ref={spinG}>
        <group ref={tilt}>
          <RoundedBox args={[w + 0.18, h + 0.18, 0.1]} radius={0.04} smoothness={4} position={[0, 0, -0.06]}>
            <meshStandardMaterial color="#0E0F15" metalness={0.92} roughness={0.28} />
          </RoundedBox>
          <mesh
            material={material}
            onPointerMove={(e: ThreeEvent<PointerEvent>) => {
              if (e.uv) target.current = { x: e.uv.x - 0.5, y: e.uv.y - 0.5 };
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHover(true);
              blip(1100, 0.05, 0.03);
            }}
            onPointerOut={() => {
              target.current = { x: 0, y: 0 };
              setHover(false);
            }}
            onPointerDown={(e: ThreeEvent<PointerEvent>) => {
              if (e.button !== 0 || e.pointerType !== 'mouse') return;
              const s = spin.current;
              s.dragging = true;
              s.moved = 0;
              s.lastX = e.nativeEvent.clientX;
              document.documentElement.dataset.dragging = '1';
            }}
            onClick={(e) => {
              e.stopPropagation();
              // a drag is a spin, not a click
              if (spin.current.moved > 6) return;
              blip(660, 0.12, 0.06);
              swell(1.2);
              useStore.getState().openCase(project.slug, false);
            }}
          >
            <planeGeometry args={[w, h]} />
          </mesh>
        </group>
      </group>
      {/* reflection in the wet floor */}
      <mesh ref={mirrorM} material={material} position={[0, 2 * (FLOOR_Y - position[1]), 0]} scale={[1, -1, 1]}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <Label text={project.title} height={0.16} color="#C9C2DE" position={[-w / 2, -h / 2 - 0.34, 0]} />
      {/* gallery stand: a rear housing, a slim mast and a heavy base with a lit front edge */}
      <mesh position={[0, -h / 2 - standH / 2, -0.32]}>
        <boxGeometry args={[0.12, standH, 0.12]} />
        <meshStandardMaterial color="#15161E" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, FLOOR_Y - position[1] + 0.05, -0.2]}>
        <boxGeometry args={[Math.min(w * 0.55, 2.4), 0.1, 1.1]} />
        <meshStandardMaterial color="#121319" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, FLOOR_Y - position[1] + 0.06, 0.36]}>
        <boxGeometry args={[Math.min(w * 0.55, 2.4), 0.025, 0.012]} />
        <meshBasicMaterial color={project.palette.primary} toneMapped={false} />
      </mesh>
      <mesh material={spill} rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y - position[1] + 0.02, 2.25]} renderOrder={3}>
        <planeGeometry args={[w * 1.8, 4.5]} />
      </mesh>
      <Beam ref={beam} from={LAMP} to={AIM} radius={2.4} />
    </group>
  );
}
