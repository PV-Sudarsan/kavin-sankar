'use client';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

/** Tells mouse users they can bring the house lights up; leaves once they have. */
export function HoldHint() {
  const mode = useStore((s) => s.mode);
  const entered = useStore((s) => s.entered);
  const [done, setDone] = useState(false);
  const [fine, setFine] = useState(false);
  useEffect(() => {
    setFine(window.matchMedia('(pointer: fine)').matches);
    const on = () => setDone(true);
    window.addEventListener('ks-flood', on);
    return () => window.removeEventListener('ks-flood', on);
  }, []);
  if (!fine || !entered || (mode !== 'full' && mode !== 'lite')) return null;
  return (
    <p className={`hold-hint${done ? ' is-done' : ''}`} aria-hidden="true">
      Press and hold to light the hall
    </p>
  );
}
