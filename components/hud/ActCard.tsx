'use client';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { setAct } from '@/lib/audio';
import { PROJECT_STOP_START, STOP_ABOUT, STOP_CONTACT, STOP_EXPERIENCE, STOP_PROCESS, STOP_SERVICES, STOP_WRITING } from '@/lib/layout';

// The film's acts, in order. The hero is act I and opens with the title, so it gets no card.
const acts = [
  { n: 'I', title: 'The studio', from: 0 },
  { n: 'II', title: 'The designer', from: STOP_ABOUT },
  { n: 'III', title: 'The craft', from: STOP_SERVICES },
  { n: 'IV', title: 'The work', from: PROJECT_STOP_START },
  { n: 'V', title: 'The method', from: STOP_PROCESS },
  { n: 'VI', title: 'The path', from: STOP_EXPERIENCE },
  { n: 'VII', title: 'The ideas', from: STOP_WRITING },
  { n: 'VIII', title: 'The invitation', from: STOP_CONTACT },
];

function actAt(stop: number) {
  let a = 0;
  acts.forEach((x, i) => {
    if (stop >= x.from) a = i;
  });
  return a;
}

/** A title card between acts, the way a film marks its chapters. Decorative: the headings carry the content. */
export function ActCard() {
  const active = useStore((s) => s.active);
  const mode = useStore((s) => s.mode);
  const entered = useStore((s) => s.entered);
  const [card, setCard] = useState({ act: 1, on: false });
  const [flash, setFlash] = useState(0);
  const lastFlash = useRef(0);
  const last = useRef(0);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const act = actAt(active);
    if (act === last.current) return;
    last.current = act;
    setAct(act);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setCard((c) => ({ ...c, on: false }));
    if (!entered || act === 0 || (mode !== 'full' && mode !== 'lite')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // a light cut between acts; never more than one a second, well under any flash threshold
    const now = performance.now();
    if (now - lastFlash.current > 1000) {
      lastFlash.current = now;
      setFlash((f) => f + 1);
    }
    // wait until the visitor settles in the act, so a fast scroll does not flash every card
    timers.current = [setTimeout(() => setCard({ act, on: true }), 280), setTimeout(() => setCard({ act, on: false }), 2300)];
  }, [active, entered, mode]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <>
      {flash > 0 && <div key={flash} className="cut" aria-hidden="true" />}
      <div className={`act${card.on ? ' is-on' : ''}`} aria-hidden="true">
        <span className="act-n">Act {acts[card.act].n}</span>
        <span className="act-title">{acts[card.act].title}</span>
      </div>
    </>
  );
}
