'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * A soft ring that trails the pointer and swells over anything clickable,
 * including objects in the 3D world. Buttons marked data-magnetic lean
 * toward the pointer. The system cursor stays visible.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    setOk(window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!ok) return;
    const pos = { x: -100, y: -100 };
    const tgt = { x: -100, y: -100 };
    let raf = 0;
    let magnet: HTMLElement | null = null;
    const HOT = 'a, button, [role="button"], [data-magnetic]';
    const isHot = (el: Element | null) => !!el?.closest(HOT) || document.documentElement.dataset.hover3d === '1';
    const onMove = (e: PointerEvent) => {
      tgt.x = e.clientX;
      tgt.y = e.clientY;
      ring.current?.classList.add('is-live');
      ring.current?.classList.toggle('is-hot', isHot(e.target as Element | null));
      const m = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (magnet && magnet !== m) magnet.style.transform = '';
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
      }
    };
    // the element under a still pointer changes on scroll, or when it disappears (the loader's buttons)
    let check = 0;
    const recheck = () => {
      cancelAnimationFrame(check);
      check = requestAnimationFrame(() => ring.current?.classList.toggle('is-hot', isHot(document.elementFromPoint(tgt.x, tgt.y))));
    };
    const onLeave = () => {
      ring.current?.classList.remove('is-live');
      if (magnet) magnet.style.transform = '';
      magnet = null;
    };
    let frames = 0;
    const loop = () => {
      // a still pointer can end up over something new without any event (an overlay fading out)
      if (++frames % 30 === 0) recheck();
      pos.x += (tgt.x - pos.x) * 0.2;
      pos.y += (tgt.y - pos.y) * 0.2;
      if (ring.current) ring.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', recheck, { passive: true });
    window.addEventListener('click', recheck);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(check);
      window.removeEventListener('scroll', recheck);
      window.removeEventListener('click', recheck);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [ok]);

  if (!ok) return null;
  return <div ref={ring} className="cursor" aria-hidden="true" />;
}
