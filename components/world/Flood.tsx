'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { blip } from '@/lib/audio';
import { env } from './shared';

/**
 * Hold the pointer down on the hall (not on a screen) and the house lights come
 * up: the slots, the truss lamps and their shafts, and a fill light. Release and
 * the hall falls back into the dark.
 */
export function Flood() {
  const el = useThree((s) => s.gl.domElement);
  const held = useRef<number | null>(null);
  const told = useRef(false);

  useEffect(() => {
    const down = (e: PointerEvent) => {
      if (e.target !== el || e.button !== 0) return;
      held.current = performance.now();
    };
    const up = () => (held.current = null);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    return () => {
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', up);
    };
  }, [el]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    // a short hold first, so ordinary clicks and drags never flash the hall
    const on = held.current !== null && performance.now() - held.current > 320 && !document.documentElement.dataset.dragging;
    if (on && env.flood < 0.02 && !told.current) {
      told.current = true;
      blip(220, 0.5, 0.05);
      window.dispatchEvent(new Event('ks-flood'));
    }
    if (!on) told.current = false;
    env.flood += ((on ? 1 : 0) - env.flood) * (1 - Math.exp(-d * (on ? 2.2 : 3)));
  });
  return null;
}
