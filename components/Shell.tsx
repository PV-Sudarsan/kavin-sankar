'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { detectMode } from '@/lib/quality';
import { useStore } from '@/lib/store';
import { fontFamily } from '@/lib/draw';
import { Loader } from './hud/Loader';
import { Hud } from './hud/Hud';
import { Cursor } from './hud/Cursor';
import { SmoothScroll } from './hud/SmoothScroll';
import { RevealObserver } from './hud/Reveal';
import { ScrollTracker } from './hud/ScrollTracker';
import { ActCard } from './hud/ActCard';
import { HoldHint } from './hud/HoldHint';
import { CaseOverlay } from './hud/CaseOverlay';
import { FlatTilt } from './hud/FlatTilt';
import { WorldBoundary } from './WorldBoundary';

const Experience = dynamic(() => import('./world/Experience'), { ssr: false });

/** Client root: picks the view, loads fonts, mounts the 3D world. */
export function Shell() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const setProgress = useStore((s) => s.setProgress);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    setMode(detectMode());
    const d = fontFamily('display');
    const b = fontFamily('body');
    Promise.all([document.fonts.load(`700 64px ${d}`), document.fonts.load(`400 24px ${b}`), document.fonts.load(`600 24px ${b}`)])
      .catch(() => undefined)
      .then(() => {
        setFontsReady(true);
        setProgress(0.5);
      });
  }, [setMode, setProgress]);

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    if (mode === 'flat' && fontsReady) setProgress(1);
  }, [mode, fontsReady, setProgress]);

  // If the 3D world has not come up in time, fall back to the flat view.
  useEffect(() => {
    if (!fontsReady || (mode !== 'full' && mode !== 'lite')) return;
    const t = setTimeout(() => {
      if (useStore.getState().progress < 1) setMode('flat');
    }, 9000);
    return () => clearTimeout(t);
  }, [fontsReady, mode, setMode]);

  const show3d = fontsReady && (mode === 'full' || mode === 'lite');
  return (
    <>
      {show3d && (
        <WorldBoundary
          onError={() => {
            setMode('flat');
            setProgress(1);
          }}
        >
          <Experience />
        </WorldBoundary>
      )}
      <ScrollTracker />
      <Hud />
      <SmoothScroll />
      <RevealObserver />
      <Cursor />
      <ActCard />
      <HoldHint />
      <CaseOverlay />
      <FlatTilt />
      <div className="letterbox" aria-hidden="true">
        <i />
        <i />
      </div>
      <Loader />
    </>
  );
}
