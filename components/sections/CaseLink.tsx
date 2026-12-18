'use client';
import { useStore } from '@/lib/store';
import { swell } from '@/lib/audio';

/** Opens a project's case study: inside the film when scripts run, its own page otherwise. */
export function CaseLink({ slug, title }: { slug: string; title: string }) {
  return (
    <a
      className="btn btn-primary"
      href={`/work/${slug}/`}
      data-magnetic
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const { mode, openCase } = useStore.getState();
        const in3d = mode === 'full' || mode === 'lite';
        if (in3d) swell(1.2);
        openCase(slug, !in3d);
      }}
    >
      Open the case study<span className="sr-only">: {title}</span>
    </a>
  );
}
