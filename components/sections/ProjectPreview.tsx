'use client';
import { useEffect, useRef } from 'react';
import type { Project } from '@/content/site';
import { drawScreen, SCREEN } from '@/lib/draw';

/** Flat-view preview: the real thumbnail if set, otherwise the generated screen. */
export function ProjectPreview({ project, className = '' }: { project: Project; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { w, h } = SCREEN[project.kind];
  useEffect(() => {
    if (project.thumbnail) return;
    let alive = true;
    // draw once the display fonts are in, so the preview's type is right
    document.fonts.ready.then(() => {
      if (!alive || !ref.current) return;
      try {
        drawScreen(ref.current.getContext('2d')!, project, false);
      } catch {
        /* preview is decorative; the text and link still work */
      }
    });
    return () => {
      alive = false;
    };
  }, [project]);

  if (project.thumbnail) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.thumbnail} alt="" className={`preview ${project.kind} ${className}`} width={w} height={h} loading="lazy" />;
  }
  return <canvas ref={ref} width={w} height={h} className={`preview ${project.kind} ${className}`} aria-hidden="true" />;
}
