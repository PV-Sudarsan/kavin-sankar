'use client';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { setSoundEnabled } from '@/lib/audio';

/**
 * 000 to 100 counter while fonts and the 3D world get ready. In the 3D views
 * the visitor then chooses how to enter, which also unlocks audio. The flat
 * view skips the choice and fades straight in.
 */
export function Loader() {
  const progress = useStore((s) => s.progress);
  const mode = useStore((s) => s.mode);
  const entered = useStore((s) => s.entered);
  const enter = useStore((s) => s.enter);
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);
  const shownRef = useRef(0);
  const firstBtn = useRef<HTMLButtonElement>(null);
  const flat = mode === 'flat';

  // count up smoothly, never faster than the real progress
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      const target = progress * 100;
      const speed = flat ? 0.4 : 0.075; // percent per ms
      shownRef.current = Math.min(target, shownRef.current + dt * speed);
      setShown(Math.floor(shownRef.current));
      if (shownRef.current < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress, flat]);

  const done = shown >= 100;

  useEffect(() => {
    if (done && flat && !entered) enter(false);
  }, [done, flat, entered, enter]);

  useEffect(() => {
    if (done && !flat) firstBtn.current?.focus({ preventScroll: true });
  }, [done, flat]);

  useEffect(() => {
    const html = document.documentElement;
    // While the welcome dialog is up, everything behind it is out of reach.
    const behind = Array.from(document.querySelectorAll<HTMLElement>('#main, .hud, .skip'));
    behind.forEach((el) => (el.inert = !entered));
    if (!entered) html.classList.add('is-locked');
    else {
      html.classList.remove('is-locked');
      html.classList.add('is-entered');
      const t = setTimeout(() => setGone(true), 1500);
      return () => clearTimeout(t);
    }
  }, [entered]);

  if (gone) return null;

  const go = (sound: boolean) => {
    if (useStore.getState().entered) return;
    setSoundEnabled(sound);
    enter(sound);
    window.scrollTo(0, 0);
    document.getElementById('main-title')?.focus({ preventScroll: true });
  };

  return (
    <div className={`loader${entered ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Welcome" aria-busy={!done}>
      <div className="loader-inner">
        <p className="loader-count" aria-hidden="true">
          {String(shown).padStart(3, '0')}
        </p>
        <div className="loader-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${shown / 100})` }} />
        </div>
        <p className="sr-only" aria-live="polite">
          {done ? 'Ready.' : 'Loading the canvas.'}
        </p>
        <div className={`loader-actions${done && !flat ? ' is-ready' : ''}`}>
          {done && !flat && (
            <>
              <p className="loader-note">A short film in the dark. Best on a desktop, with sound on.</p>
              <div className="row">
                <button ref={firstBtn} className="btn btn-primary" onClick={() => go(true)}>
                  Enter with sound
                </button>
                <button className="btn" onClick={() => go(false)}>
                  Enter quietly
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
