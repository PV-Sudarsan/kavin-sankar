'use client';
import { useCallback, useRef, useState } from 'react';
import { blip } from '@/lib/audio';

type Shape = { id: string; name: string; tx: number; ty: number; x: number; y: number; done: boolean };

const SNAP = 7;
const start = (): Shape[] => [
  { id: 'a', name: 'Square', tx: 30, ty: 40, x: 74, y: 112, done: false },
  { id: 'b', name: 'Circle', tx: 140, ty: 40, x: 118, y: 18, done: false },
  { id: 'c', name: 'Bar', tx: 250, ty: 40, x: 214, y: 120, done: false },
];

function ShapeSvg({ id, x, y, ghost }: { id: string; x: number; y: number; ghost?: boolean }) {
  const p = ghost
    ? { fill: 'none', stroke: '#2D5BFF', strokeDasharray: '5 5', strokeWidth: 1.5 }
    : { fill: id === 'b' ? '#2D5BFF' : '#15162A' };
  if (id === 'b') return <circle cx={x + 40} cy={y + 40} r={40} {...p} />;
  if (id === 'c') return <rect x={x} y={y + 22} width={80} height={36} rx={18} {...p} />;
  return <rect x={x} y={y} width={80} height={80} rx={14} {...p} />;
}

/**
 * Mini game: drag (or use arrow keys on) three shapes until they snap into
 * their dashed slots.
 */
export function SnapGame() {
  const [shapes, setShapes] = useState(start);
  const [status, setStatus] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const won = shapes.every((s) => s.done);

  const shapesRef = useRef(shapes);
  shapesRef.current = shapes;

  // Compute the next state first, then fire sounds and announcements once.
  const move = useCallback((id: string, x: number, y: number) => {
    const prev = shapesRef.current;
    const s = prev.find((v) => v.id === id);
    if (!s || s.done) return;
    const nx = Math.max(0, Math.min(280, x));
    const ny = Math.max(0, Math.min(120, y));
    const snapped = Math.abs(nx - s.tx) <= SNAP && Math.abs(ny - s.ty) <= SNAP;
    const next = prev.map((v) => (v.id !== id ? v : snapped ? { ...v, x: v.tx, y: v.ty, done: true } : { ...v, x: nx, y: ny }));
    shapesRef.current = next;
    setShapes(next);
    if (!snapped) return;
    blip(1046, 0.12, 0.07);
    if (drag.current?.id === id) drag.current = null;
    const left = next.filter((v) => !v.done).length;
    setStatus(left ? `${s.name} snapped. ${left} to go.` : 'All aligned. Pixel-perfect, promise.');
    if (!left) setTimeout(() => blip(1568, 0.25, 0.07), 140);
  }, []);

  const toSvg = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  return (
    <div className="snap">
      <p className="snap-title" id="snap-help">
        Align the shapes. Drag them into the dashed slots, or focus one and use the arrow keys.
      </p>
      <svg ref={svg} viewBox="0 0 360 200" className="snap-board" role="group" aria-labelledby="snap-help" onPointerMove={(e) => {
          if (!drag.current) return;
          const p = toSvg(e);
          move(drag.current.id, p.x - drag.current.dx, p.y - drag.current.dy);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {shapes.map((s) => (
          <ShapeSvg key={`g-${s.id}`} id={s.id} x={s.tx} y={s.ty} ghost />
        ))}
        {shapes.map((s) => (
          <g
            key={s.id}
            tabIndex={0}
            role="button"
            aria-roledescription="movable shape"
            aria-label={s.done ? `${s.name}, aligned` : `${s.name}, ${Math.round(s.x - s.tx)} px across and ${Math.round(s.y - s.ty)} px down from its slot`}
            aria-disabled={s.done}
            className={`snap-shape${s.done ? ' done' : ''}`}
            onPointerDown={(e) => {
              if (s.done) return;
              (e.target as Element).setPointerCapture?.(e.pointerId);
              const p = toSvg(e);
              drag.current = { id: s.id, dx: p.x - s.x, dy: p.y - s.y };
              blip(700, 0.04, 0.03);
            }}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 16 : 4;
              const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
              const v = d[e.key];
              if (!v || s.done) return;
              e.preventDefault();
              move(s.id, s.x + v[0], s.y + v[1]);
            }}
          >
            <ShapeSvg id={s.id} x={s.x} y={s.y} />
          </g>
        ))}
        {won && (
          <g className="confetti" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <rect key={i} x={180} y={90} width={8} height={8} rx={2} style={{ ['--a' as string]: `${i * 20}deg`, ['--d' as string]: `${70 + (i % 4) * 22}px` }} fill={i % 3 ? '#2D5BFF' : i % 2 ? '#F24E6B' : '#15162A'} />
            ))}
          </g>
        )}
      </svg>
      <div className="snap-foot">
        <p aria-live="polite" className="snap-status">
          {won ? 'Pixel-perfect, promise.' : status}
        </p>
        {won && (
          <button
            className="snap-reset"
            onClick={() => {
              setShapes(start());
              setStatus('');
            }}
          >
            Shuffle again
          </button>
        )}
      </div>
    </div>
  );
}
