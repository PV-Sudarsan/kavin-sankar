'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { scrollState } from '@/lib/store';
import { STOP_CONTACT } from '@/lib/layout';
import { nearStop } from './shared';

/** Hides its children away from their stop, so they neither clutter other views nor cost draw calls. */
export function StopGroup({ stop, range = 1.6, children }: { stop: number; range?: number; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.visible = nearStop(stop, scrollState.t, range, STOP_CONTACT);
  });
  return <group ref={g}>{children}</group>;
}
