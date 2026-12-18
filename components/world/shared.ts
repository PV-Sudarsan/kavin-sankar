'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/** Values the camera rig writes each frame and other objects read. */
export const env = {
  intro: 0, // 0..1 cold-open progress
  t: 0, // smoothed scroll stop position
  focus: new THREE.Vector3(), // what the camera is framing
  flood: 0, // 0..1 house lights, while the visitor holds the pointer down
  speed: 0, // smoothed scroll speed, in stops per second
  dive: 0, // 0..1 the camera's dive into a project screen
};

export function useCanvasTexture(draw: () => HTMLCanvasElement, deps: unknown[] = []) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(draw());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // `draw` is an inline closure; callers list what it depends on in `deps`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

export const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
export const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 1 at the stop, falling to 0 by `width` stops away. */
export const near = (stop: number, width = 1) => 1 - smooth(width * 0.4, width, Math.abs(env.t - stop));

export function setHover(on: boolean) {
  document.body.style.cursor = on ? 'pointer' : '';
  document.documentElement.dataset.hover3d = on ? '1' : '';
}

/** Show a scene only near its stop, plus in the closing wide shot. */
export function nearStop(stop: number, t: number, range = 1.6, finale = 0) {
  return Math.abs(t - stop) < range || (finale > 0 && t > finale - 0.9);
}

/** Where each project screen stands, for the camera's dive into it. */
export const screens = new Map<string, { center: THREE.Vector3; normal: THREE.Vector3; h: number; lamp?: THREE.Vector3; aim?: THREE.Vector3 }>();
