'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, RoundedBox, SpotLight } from '@react-three/drei';
import * as THREE from 'three';
import { site } from '@/content/site';
import { drawTool, fontFamily, makeCanvas, palette } from '@/lib/draw';
import { FLOOR_Y, MONOLITH, MONOLITH_POS } from '@/lib/layout';
import { ease, env, near, smooth, useCanvasTexture } from './shared';

/**
 * The light inside the glass: a warm leak from above, a thin frame and the role.
 * The background is clear, so the name standing behind the slab reads through it.
 */
function useCoreTexture() {
  return useCanvasTexture(() => {
    const w = 540;
    const h = 1000;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    const r = ctx.createRadialGradient(w * 0.5, 0, 10, w * 0.5, 0, h * 0.75);
    r.addColorStop(0, 'rgba(255,179,107,0.5)');
    r.addColorStop(0.5, 'rgba(255,179,107,0.08)');
    r.addColorStop(1, 'rgba(255,179,107,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
    const b = ctx.createLinearGradient(0, h * 0.7, 0, h);
    b.addColorStop(0, 'rgba(5,6,11,0)');
    b.addColorStop(1, 'rgba(5,6,11,0.55)');
    ctx.fillStyle = b;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.strokeStyle = 'rgba(255,214,170,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, w - 80, h - 80);
    ctx.fillStyle = 'rgba(255,226,194,0.9)';
    ctx.textAlign = 'center';
    ctx.font = `500 30px ${fontFamily('body')}`;
    ctx.fillText(site.role, w / 2, h - 110);
    ctx.fillRect(w / 2 - 40, h - 88, 80, 2);
    return c;
  }, []);
}

const TOOL_STYLE: Record<string, { mark: string; color: string }> = {
  Figma: { mark: 'Fi', color: '#2A2A33' },
  'Adobe XD': { mark: 'Xd', color: '#B0328F' },
  Photoshop: { mark: 'Ps', color: '#1F6FD1' },
  Illustrator: { mark: 'Ai', color: '#D17200' },
  ChatGPT: { mark: 'AI', color: '#0E8F70' },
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
    const a = (index / total) * Math.PI * 2 + state.clock.elapsedTime * 0.12;
    const radius = 2.9 + 0.5 * (1 - show);
    m.position.set(Math.cos(a) * radius, MONOLITH_POS[1] + 0.4 + Math.sin(a * 2 + index) * 0.6, Math.sin(a) * radius);
    m.scale.setScalar(Math.max(show, 0.0001));
    m.visible = show > 0.001;
    m.quaternion.copy(camera.quaternion);
  });
  return (
    <mesh ref={ref}>
      <planeGeometry args={[0.95, 0.95]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

export function Monolith({ full, rich }: { full: boolean; rich: boolean }) {
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const haloMat = useRef<THREE.MeshBasicMaterial>(null);
  const coreTex = useCoreTexture();
  const coreMat = useMemo(() => new THREE.MeshBasicMaterial({ map: coreTex, toneMapped: false, side: THREE.DoubleSide, transparent: true, depthWrite: false }), [coreTex]);
  useEffect(() => () => coreMat.dispose(), [coreMat]);
  const mirror = useRef<THREE.Group>(null);
  const haloColor = new THREE.Color(palette.amber);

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
              color="#D9E0FF"
              backside={false}
            />
          ) : (
            <meshPhysicalMaterial color="#2A3152" roughness={0.12} metalness={0.2} clearcoat={1} transparent opacity={0.32} depthWrite={false} />
          )}
        </RoundedBox>
        {/* brushed metal caps, top and bottom of the glass */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, (s * MONOLITH.h) / 2, 0]}>
            <boxGeometry args={[MONOLITH.w + 0.04, 0.07, MONOLITH.d + 0.04]} />
            <meshStandardMaterial color="#C9B8A0" metalness={1} roughness={0.32} />
          </mesh>
        ))}
        {/* the title card sits on the glass face, crisp, with the glass glowing behind it */}
        <mesh material={coreMat} position={[0, 0, MONOLITH.d / 2 + 0.004]}>
          <planeGeometry args={[MONOLITH.w * 0.84, MONOLITH.h * 0.88]} />
        </mesh>
      </group>
      {/* the core's reflection in the wet floor */}
      <group ref={mirror} scale={[1, -1, 1]}>
        <mesh material={coreMat}>
          <planeGeometry args={[MONOLITH.w * 0.84, MONOLITH.h * 0.88]} />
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
        <meshBasicMaterial color="#FFB36B" toneMapped={false} />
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
        color="#FFB36B"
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
        color="#6F8BFF"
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
