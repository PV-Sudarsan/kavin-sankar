'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from './shared';

/**
 * The visitor holds a torch: a narrow warm light from just beside the lens,
 * aimed wherever the pointer points. It catches the wet floor, the metal and
 * the glass. It wakes on the first pointer move, so touch screens never see it.
 */
export function Torch() {
  const light = useRef<THREE.SpotLight>(null);
  const scene = useThree((s) => s.scene);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const aim = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const live = useRef(0);
  const moved = useRef(false);

  useEffect(() => {
    const on = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') moved.current = true;
    };
    window.addEventListener('pointermove', on);
    return () => window.removeEventListener('pointermove', on);
  }, []);

  useLayoutEffect(() => {
    const l = light.current;
    if (!l) return;
    scene.add(l.target);
    return () => {
      scene.remove(l.target);
    };
  }, [scene]);

  useFrame((state, dt) => {
    const l = light.current;
    if (!l) return;
    const cam = state.camera;
    ray.setFromCamera(state.pointer, cam);
    // aim at the depth of whatever the camera is framing
    const dist = Math.max(cam.position.distanceTo(env.focus), 4);
    aim.copy(ray.ray.direction).multiplyScalar(dist).add(ray.ray.origin);
    l.target.position.lerp(aim, Math.min(dt * 8, 1));
    l.position.copy(cam.position).add(offset.set(0.6, 0.9, 0).applyQuaternion(cam.quaternion));
    live.current += ((moved.current ? 1 : 0) * env.intro - live.current) * Math.min(dt * 2, 1);
    l.intensity = 90 * live.current;
  });

  return <spotLight ref={light} color="#E0D6FF" angle={0.16} penumbra={0.85} distance={60} decay={1.4} intensity={0} />;
}
