'use client';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import { scrollState, useStore } from '@/lib/store';
import { savePreference } from '@/lib/quality';
import { blip, setSoundEnabled } from '@/lib/audio';
import { PROJECT_STOP_START, STOP_ABOUT, STOP_CONTACT, STOP_EXPERIENCE, STOP_PROCESS, STOP_WRITING } from '@/lib/layout';

// The name in the corner links home, so the list starts at About.
const pages = [
  { id: 'about', label: 'About', from: STOP_ABOUT, to: PROJECT_STOP_START - 1 },
  { id: 'work', label: 'Work', from: PROJECT_STOP_START, to: STOP_PROCESS - 1 },
  { id: 'process', label: 'Process', from: STOP_PROCESS, to: STOP_PROCESS },
  { id: 'experience', label: 'Experience', from: STOP_EXPERIENCE, to: STOP_EXPERIENCE },
  { id: 'writing', label: 'Writing', from: STOP_WRITING, to: STOP_WRITING },
  { id: 'contact', label: 'Contact', from: STOP_CONTACT, to: STOP_CONTACT },
];

export function Hud() {
  const active = useStore((s) => s.active);
  const sound = useStore((s) => s.sound);
  const mode = useStore((s) => s.mode);
  const entered = useStore((s) => s.entered);
  const setSound = useStore((s) => s.setSound);
  const setMode = useStore((s) => s.setMode);
  const bar = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  useEffect(() => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'), []);
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('ks-theme', next);
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${scrollState.t / Math.max(scrollState.count - 1, 1)})`;
      // the side shade that keeps text legible lifts for the title shot
      document.documentElement.style.setProperty('--scrim', Math.min(scrollState.t * 1.6, 1).toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const is3d = mode === 'full' || mode === 'lite';

  return (
    <>
      <header className={`hud${entered ? ' is-in' : ''}`}>
        <a href="#top" className="hud-name">
          {site.name}
        </a>
        <nav className="pages" aria-label="Sections">
          <ul>
            {pages.map((p) => {
              const on = active >= p.from && active <= p.to;
              return (
                <li key={p.id}>
                  <a href={`#${p.id}`} aria-current={on ? 'true' : undefined} className={on ? 'on' : ''}>
                    {p.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hud-tools">
          <button
            className="hud-btn"
            aria-pressed={sound}
            onClick={() => {
              const next = !sound;
              setSound(next);
              setSoundEnabled(next);
              blip(next ? 880 : 440);
            }}
          >
            <span className={`eq${sound ? ' on' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Sound
          </button>
          {mode === 'flat' && (
            <button className="hud-btn" aria-pressed={theme === 'dark'} onClick={toggleTheme}>
              Dark<span className="hud-long"> theme</span>
            </button>
          )}
          {mode !== 'pending' && (
            <button
              className="hud-btn"
              onClick={() => {
                const next = is3d ? 'flat' : 'full';
                savePreference(next);
                setMode(next);
              }}
            >
              {is3d ? 'Flat' : '3D'}
              <span className="hud-long"> view</span>
            </button>
          )}
        </div>
      </header>
      <div className="progress" aria-hidden="true">
        <div ref={bar} />
      </div>
    </>
  );
}
