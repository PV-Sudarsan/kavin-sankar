import type { Project } from '@/content/site';
import { site } from '@/content/site';
import { ProjectPreview } from './ProjectPreview';

/** The case study itself, shared by the in-world overlay and the static /work/ page. */
export function CaseStudyBody({ project, headingId, headingLevel = 'h1' }: { project: Project; headingId: string; headingLevel?: 'h1' | 'h2' }) {
  const i = site.projects.findIndex((p) => p.slug === project.slug);
  const H = headingLevel;
  return (
    <article className={`case case-${project.kind}`}>
      <header className="case-head">
        <p className="kicker">
          Selected work, {i + 1} of {site.projects.length}
        </p>
        <H id={headingId} className="case-title">
          {project.title}
        </H>
        <p className="case-headline">{project.headline}</p>
        <p className="case-summary">{project.summary}</p>
        <dl className="case-facts">
          <div>
            <dt>Focus</dt>
            <dd>{project.tags.join(', ')}</dd>
          </div>
          <div>
            <dt>Platform</dt>
            <dd>{project.kind === 'web' ? 'Web' : 'Mobile'}</dd>
          </div>
          {project.tool ? (
            <div>
              <dt>Designed in</dt>
              <dd>{project.tool}</dd>
            </div>
          ) : null}
        </dl>
      </header>
      <figure className="case-hero">
        <ProjectPreview project={project} />
      </figure>
      {project.story?.length ? (
        <div className="case-story">
          {project.story.map((s) => (
            <section key={s.heading}>
              <h3>{s.heading}</h3>
              {s.body.map((b, k) => (
                <p key={k}>{b}</p>
              ))}
            </section>
          ))}
        </div>
      ) : null}
      {project.gallery?.length ? (
        <div className="case-gallery">
          {project.gallery.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      ) : null}
      {project.href ? (
        <p className="case-cta">
          <a className="btn btn-primary" href={project.href} target="_blank" rel="noopener noreferrer">
            {project.hrefLabel}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ) : null}
    </article>
  );
}
