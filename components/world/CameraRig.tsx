'use client';
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { site } from '@/content/site';
import { PROJECT_STOP_START, shots, STOP_CONTACT, STOP_COUNT, STOP_PROCESS } from '@/lib/layout';
import { scrollState, useStore } from '@/lib/store';
import { ease, env, near, screens, smooth } from './shared';
import { setMix } from '@/lib/audio';

/**
 * Moves the camera between shots like a dolly on a track: positions and aim
 * points ride smooth curves, the lens changes focal length between shots, and
 * a faint handheld drift keeps it alive.
 */
export function CameraRig() {
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(size.height, 1);
  const rig = useMemo(() => {
    const list = shots(aspect);
    // A waypoint between every pair of shots. The curve is sampled evenly by point
    // index, so stop i still lands exactly on point 2i. Between two installations the
    // waypoint pulls back toward the aisle centre: the camera breathes out between
    // screens instead of brushing past one.
    const pos: THREE.Vector3[] = [];
    const look: THREE.Vector3[] = [];
    list.forEach((k, i) => {
      pos.push(new THREE.Vector3(...k.pos));
      look.push(new THREE.Vector3(...k.look));
      const next = list[i + 1];
      if (!next) return;
      const mid = new THREE.Vector3(...k.pos).add(new THREE.Vector3(...next.pos)).multiplyScalar(0.5);
      const gallery = i >= PROJECT_STOP_START - 1 && i + 1 <= STOP_PROCESS;
      if (gallery) {
        mid.x *= 0.2;
        mid.z += 8;
        mid.y += 0.8;
      }
      pos.push(mid);
      look.push(new THREE.Vector3(...k.look).add(new THREE.Vector3(...next.look)).multiplyScalar(0.5));
    });
    return {
      pos: new THREE.CatmullRomCurve3(pos, false, 'centripetal'),
      look: new THREE.CatmullRomCurve3(look, false, 'centripetal'),
      fov: list.map((k) => k.fov),
    };
  }, [aspect]);

  const look = useRef(new THREE.Vector3());
  const tPos = useRef(new THREE.Vector3());
  const tLook = useRef(new THREE.Vector3());
  const introStart = useRef<number | null>(null);
  const first = useRef(true);
  const diveSlug = useRef<string | null>(null);
  const divePos = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const time = state.clock.elapsedTime;
    if (useStore.getState().entered && introStart.current === null) introStart.current = time;
    env.intro = introStart.current === null ? 0 : ease((time - introStart.current) / 3.2);

    // automated screenshots set window.__ksSnap to skip easing on slow renderers
    const snap = (window as unknown as { __ksSnap?: boolean }).__ksSnap === true;
    const prevT = env.t;
    env.t += (scrollState.t - env.t) * (snap ? 1 : 1 - Math.exp(-d * 3.2));
    const v = snap || d <= 0 ? 0 : THREE.MathUtils.clamp((env.t - prevT) / d, -3, 3);
    env.speed += (v - env.speed) * (1 - Math.exp(-d * 4));
    const u = THREE.MathUtils.clamp(env.t / (STOP_COUNT - 1), 0, 1);
    rig.pos.getPoint(u, tPos.current);
    rig.look.getPoint(u, tLook.current);

    // cold open: start low and close to the floor, then rise into the hero shot
    const rise = 1 - env.intro;
    tPos.current.y -= rise * 1.6;
    tPos.current.z += rise * 5;
    tLook.current.y += rise * 1.2;

    // the dive: fly into a project's screen until it fills the frame, then the case study opens
    const store = useStore.getState();
    if (store.caseSlug) diveSlug.current = store.caseSlug;
    env.dive = THREE.MathUtils.clamp(env.dive + (store.caseSlug ? 1 : -1) * (snap ? 1 : d / 1.15), 0, 1);
    if (store.caseSlug && !store.caseOpen && env.dive >= 1) store.showCase();
    if (!store.caseSlug && env.dive <= 0) diveSlug.current = null;
    const scr = diveSlug.current ? screens.get(diveSlug.current) : undefined;
    const dv = env.dive < 0.5 ? 4 * env.dive ** 3 : 1 - (-2 * env.dive + 2) ** 3 / 2;
    if (scr && dv > 0) {
      divePos.current.copy(scr.center).addScaledVector(scr.normal, scr.h * 0.62);
      tPos.current.lerp(divePos.current, dv);
      tLook.current.lerp(scr.center, dv);
    }

    // parallax from the pointer, plus a slow handheld drift
    const hand = 1 - dv;
    tPos.current.x += (state.pointer.x * 0.5 + Math.sin(time * 0.31) * 0.04) * hand;
    tPos.current.y += (state.pointer.y * 0.3 + Math.sin(time * 0.43 + 1.3) * 0.03) * hand;

    const cam = state.camera as THREE.PerspectiveCamera;
    if (first.current) {
      cam.position.copy(tPos.current);
      look.current.copy(tLook.current);
      first.current = false;
    }
    const k = snap ? 1 : 1 - Math.exp(-d * (3.6 + dv * 8));
    cam.position.lerp(tPos.current, k);
    look.current.lerp(tLook.current, k);
    cam.lookAt(look.current);
    // the operator leans into fast moves: a dutch tilt and a lens push that settle when the move ends
    cam.rotateZ(-env.speed * 0.045);
    env.focus.copy(look.current);

    // sound: the nearest screen hums from its side of the hall
    const pi = Math.round(env.t) - PROJECT_STOP_START;
    const onScreen = pi >= 0 && pi < site.projects.length;
    setMix(onScreen ? (pi % 2 ? 0.7 : -0.7) : 0, onScreen ? near(pi + PROJECT_STOP_START, 1.2) : 0, env.flood);

    // the haze thins for the closing wide shot so the whole hall reads
    const fog = state.scene.fog as THREE.FogExp2 | null;
    if (fog) fog.density = 0.034 - 0.024 * smooth(STOP_CONTACT - 1, STOP_CONTACT - 0.1, env.t);

    // the lens: interpolate focal length between neighbouring shots
    const f = THREE.MathUtils.clamp(env.t, 0, rig.fov.length - 1);
    const i = Math.min(Math.floor(f), rig.fov.length - 2);
    const fov = THREE.MathUtils.lerp(THREE.MathUtils.lerp(rig.fov[i], rig.fov[i + 1], f - i) + Math.min(Math.abs(env.speed), 2) * 3.5, 40, dv);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov += (fov - cam.fov) * k;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}
