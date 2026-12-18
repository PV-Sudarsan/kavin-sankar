'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { useStore } from '@/lib/store';

/** Weighted, inertial scrolling for the 3D views; native scrolling in flat view. */
export function SmoothScroll() {
  const mode = useStore((s) => s.mode);
  useEffect(() => {
    if (mode !== 'full' && mode !== 'lite') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // hold the page still while a case study is open over it
    const unsub = useStore.subscribe((s) => (s.caseOpen ? lenis.stop() : lenis.start()));
    return () => {
      unsub();
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [mode]);
  return null;
}
