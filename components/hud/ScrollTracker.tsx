'use client';
import { useEffect } from 'react';
import { scrollState, useStore } from '@/lib/store';
import { whoosh } from '@/lib/audio';

/** Maps page scroll onto the sequence of [data-stop] elements. */
export function ScrollTracker() {
  const setActive = useStore((s) => s.setActive);

  useEffect(() => {
    let anchors: number[] = [];
    let raf = 0;
    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'));
      const vh = window.innerHeight;
      anchors = els.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + window.scrollY + r.height / 2 - vh / 2;
      });
      // the last stop can never be centred if the page ends first
      const max = document.documentElement.scrollHeight - vh;
      anchors = anchors.map((a) => Math.min(Math.max(a, 0), max));
      scrollState.count = anchors.length;
      update();
    };
    const update = () => {
      const y = window.scrollY;
      let t = 0;
      if (anchors.length > 1) {
        if (y <= anchors[0]) t = 0;
        else if (y >= anchors[anchors.length - 1]) t = anchors.length - 1;
        else {
          for (let i = 0; i < anchors.length - 1; i++) {
            const a = anchors[i];
            const b = anchors[i + 1];
            if (y >= a && y < b) {
              t = i + (b - a > 0 ? (y - a) / (b - a) : 0);
              break;
            }
          }
        }
      }
      scrollState.t = t;
      const active = Math.round(t);
      if (active !== useStore.getState().active) {
        setActive(active);
        if (useStore.getState().entered) whoosh();
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [setActive]);
  return null;
}
