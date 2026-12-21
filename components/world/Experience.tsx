'use client';
import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { site } from '@/content/site';
import { useStore } from '@/lib/store';
import { PROJECT_STOP_START, projectPos, STOP_EXPERIENCE, STOP_PROCESS, STOP_SERVICES } from '@/lib/layout';
import { CameraRig } from './CameraRig';
import { Stage } from './Stage';
import { HeroLights, Monolith } from './Monolith';
import { GalleryLights, Installation } from './Installation';
import { ExperienceChapter, WritingChapter } from './Chapters';
import { StopGroup } from './StopGroup';
import { TitleName } from './TitleName';
import { Torch } from './Torch';
import { Architecture } from './Architecture';
import { Flood } from './Flood';
import { ProcessStairs, ServicesAisle } from './Acts';

const BG = '#08060F';
const CA_OFFSET = new THREE.Vector2(0.0007, 0.0005);

function Effects({ full, rich }: { full: boolean; rich: boolean }) {
  if (!full) {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.82} luminanceSmoothing={0.25} radius={0.7} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.28} />
        <Vignette offset={0.22} darkness={0.8} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={rich ? 4 : 0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={1.1} luminanceThreshold={0.82} luminanceSmoothing={0.25} radius={0.75} />
      <ChromaticAberration offset={CA_OFFSET} radialModulation modulationOffset={0.35} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.3} />
      <Vignette offset={0.22} darkness={0.82} />
    </EffectComposer>
  );
}

export default function Experience() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const setProgress = useStore((s) => s.setProgress);
  const full = mode === 'full';
  // nothing to draw behind an open case study: hold the last frame and free the GPU
  const paused = useStore((s) => s.caseOpen);
  const max = full ? 1.75 : 1.25;
  const [dpr, setDpr] = useState<[number, number]>([1, max]);
  useEffect(() => setDpr([1, max]), [max]);
  // strain rises when the frame rate cannot hold: 1 drops the costly extras, 2 drops resolution too.
  // It never falls back within a visit, so shaders are not rebuilt back and forth.
  const [strain, setStrain] = useState(0);
  const rich = full && strain === 0;

  return (
    <div className="world" aria-hidden="true">
      <Canvas
        frameloop={paused ? 'never' : 'always'}
        flat
        dpr={dpr}
        camera={{ fov: 34, near: 0.1, far: 260, position: [0, 0, 16] }}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }}
        style={{ touchAction: 'pan-y' }}
        onCreated={(state) => {
          const { scene, gl } = state;
          // test hook: automated screenshots can inspect the scene
          const w = window as unknown as { __ksSnap?: boolean; __ks?: unknown };
          if (w.__ksSnap) w.__ks = state;
          gl.domElement.addEventListener('webglcontextlost', () => setMode('flat'), { once: true });
          scene.background = new THREE.Color(BG);
          scene.fog = new THREE.FogExp2(BG, 0.034);
          setProgress(0.9);
          requestAnimationFrame(() => setProgress(1));
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setStrain((s) => Math.min(s + 1, 2));
            setDpr([1, strain >= 1 ? 1 : Math.min(max, 1.25)]);
          }}
          onIncline={() => setDpr([1, strain >= 2 ? 1 : max])}
        />
        <AdaptiveDpr pixelated={false} />
        <Flood />
        <CameraRig />
        <Stage full={full} rich={rich} />
        <Architecture full={full} />
        <StopGroup stop={0.5} range={2.4}>
          <Monolith full={full} rich={rich} />
          <TitleName />
        </StopGroup>
        <HeroLights full={full} />
        <StopGroup stop={STOP_SERVICES} range={1.8}>
          <ServicesAisle />
        </StopGroup>
        <Torch />
        {/* lights are never hidden (that would recompile shaders mid-scroll); they dim instead */}
        <GalleryLights count={site.projects.length} firstStop={PROJECT_STOP_START} />
        {site.projects.map((p, i) => (
          <Installation key={p.slug} project={p} stop={PROJECT_STOP_START + i} position={projectPos(i)} full={full} />
        ))}
        <StopGroup stop={STOP_PROCESS} range={1.8}>
          <ProcessStairs />
        </StopGroup>
        <StopGroup stop={STOP_EXPERIENCE} range={1.8}>
          <ExperienceChapter />
        </StopGroup>
        <WritingChapter />
        <Effects full={full} rich={rich} />
      </Canvas>
      <div className="scrim" />
    </div>
  );
}
