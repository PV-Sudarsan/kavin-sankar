'use client';
import { useEffect, useRef } from 'react';
import { site } from '@/content/site';
import { useStore } from '@/lib/store';
import { blip } from '@/lib/audio';
import { CaseStudyBody } from '@/components/sections/CaseStudyBody';

/**
 * The case study opened inside the film. In 3D the camera dives into the
 * screen first, then this opens over it; closing reverses the dive. The URL
 * follows (/work/<slug>/), so Back closes it and the link can be shared.
 */
export function CaseOverlay() {
  const slug = useStore((s) => s.caseSlug);
  const open = useStore((s) => s.caseOpen);
  const closeCase = useStore((s) => s.closeCase);
  const openCase = useStore((s) => s.openCase);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const pushed = useRef(false);
  const project = site.projects.find((p) => p.slug === slug);

  // history: opening pushes the case URL, Back closes it
  useEffect(() => {
    const onPop = () => {
      pushed.current = false;
      if (useStore.getState().caseSlug) closeCase();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [closeCase]);

  useEffect(() => {
    if (!open || !slug) return;
    opener.current = document.activeElement;
    if (!pushed.current) {
      history.pushState({ ksCase: slug }, '', `/work/${slug}/`);
      pushed.current = true;
    }
    const html = document.documentElement;
    html.classList.add('is-locked', 'case-open');
    panel.current?.scrollTo(0, 0);
    closeBtn.current?.focus();
    return () => {
      html.classList.remove('is-locked', 'case-open');
    };
  }, [open, slug]);

  const close = () => {
    blip(520, 0.1, 0.04);
    if (pushed.current) {
      history.back(); // popstate closes it
    } else closeCase();
    const back = opener.current;
    if (back instanceof HTMLElement) back.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
    // keep keyboard focus inside the dialog
    if (e.key === 'Tab' && panel.current) {
      const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!project) return null;
  const i = site.projects.findIndex((p) => p.slug === project.slug);
  const next = site.projects[(i + 1) % site.projects.length];

  return (
    <div className={`case-overlay${open ? ' is-open' : ''}`} inert={!open}>
      <div ref={panel} className="case-panel" role="dialog" aria-modal="true" aria-labelledby="case-overlay-title" onKeyDown={onKey}>
        <button ref={closeBtn} className="case-close hud-btn" onClick={close}>
          Close
        </button>
        <CaseStudyBody project={project} headingId="case-overlay-title" headingLevel="h2" />
        <footer className="case-foot">
          <button
            className="btn"
            onClick={() => {
              pushed.current = true;
              history.replaceState({ ksCase: next.slug }, '', `/work/${next.slug}/`);
              openCase(next.slug, true);
            }}
          >
            Next: {next.title}
          </button>
        </footer>
      </div>
    </div>
  );
}
