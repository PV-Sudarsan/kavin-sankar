import { site } from '@/content/site';
import { Shell } from '@/components/Shell';
import { SnapGame } from '@/components/sections/SnapGame';
import { ProjectPreview } from '@/components/sections/ProjectPreview';
import { Lines } from '@/components/sections/Lines';
import { CaseLink } from '@/components/sections/CaseLink';

const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Home() {
  const { contact } = site;
  const socials = [
    { label: 'Dribbble', href: contact.dribbble },
    { label: 'Behance', href: contact.behance },
    { label: 'LinkedIn', href: contact.linkedin },
    { label: 'Résumé', href: contact.resume },
  ].filter((s) => s.href);

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Shell />
      <main id="main" className="content">
        <section id="top" className="stop hero" data-stop aria-labelledby="main-title">
          <div className="panel" data-reveal>
            <p className="kicker">{site.role}</p>
            <Lines as="h1" id="main-title" className="h-hero" text={site.name} />
            <p className="lede">{site.description}</p>
            <div className="row">
              <a className="btn btn-primary" href="#work" data-magnetic>
                See my work
              </a>
              <a className="btn" href="#contact" data-magnetic>
                Get in touch
              </a>
            </div>
          </div>
          <div className="flat-only marquee" aria-hidden="true">
            <div>
              {[0, 1].map((k) => (
                <span key={k}>
                  {[...site.tools.map((t) => t.name), ...site.skills].map((n) => (
                    <b key={n}>{n}</b>
                  ))}
                </span>
              ))}
            </div>
          </div>
          <p className="scroll-cue" aria-hidden="true">
            Scroll
          </p>
        </section>

        <section id="about" className="stop" data-stop aria-labelledby="about-title">
          <div className="panel" data-reveal>
            <div className="about-main">
              <p className="kicker">About</p>
              <Lines as="h2" id="about-title" className="h-section" text="Ideas, crafted into products" />
              <p className="lede">{site.bio}</p>
            </div>
            <div className="about-side">
              <dl className="stats">
                {site.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="chips" aria-label="Skills and tools">
                {site.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
                {site.tools.map((t) => (
                  <li key={t.name}>{t.name}</li>
                ))}
              </ul>
              <SnapGame />
            </div>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title">
          <h2 id="work-title" className="sr-only">
            Selected work
          </h2>
          {site.projects.map((p, i) => (
            <article key={p.slug} className="stop project" data-stop aria-labelledby={`p-${p.slug}`}>
              <div className="panel" data-reveal>
                <p className="kicker">
                  Selected work, {i + 1} of {site.projects.length}
                </p>
                <Lines as="h3" id={`p-${p.slug}`} className="h-project" text={p.title} />
                <p className="meta">
                  {p.type}, designed in {p.tool}
                </p>
                <p className="row">
                  <CaseLink slug={p.slug} title={p.title} />
                  <a className="btn" href={p.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                    {p.hrefLabel}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </div>
              <div className="flat-only tilt">
                <ProjectPreview project={p} />
              </div>
            </article>
          ))}
        </section>

        <section id="experience" className="stop" data-stop aria-labelledby="exp-title">
          <div className="panel" data-reveal>
            <p className="kicker">Experience</p>
            <Lines as="h2" id="exp-title" className="h-section" text="Where I have worked" />
            <ol className="timeline">
              {site.experience.map((r, i) => (
                <li key={i}>
                  <p className="meta">{r.period}</p>
                  <h3>{r.role}</h3>
                  <p className="meta">
                    <a href={r.href} target="_blank" rel="noopener noreferrer">
                      {r.company}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                  <p className="body">{r.summary}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="writing" className="stop" data-stop aria-labelledby="writing-title">
          <div className="panel" data-reveal>
            <p className="kicker">Writing</p>
            <Lines as="h2" id="writing-title" className="h-section" text="Notes on the craft" />
            <ul className="posts">
              {site.posts.map((p) => (
                <li key={p.slug}>
                  <a href={`/writing/${p.slug}/`}>
                    <h3>{p.title}</h3>
                    <p className="meta">
                      {fmt(p.date)}, {p.readMinutes} min read
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="contact" className="stop contact" data-stop aria-labelledby="contact-title">
          <div className="panel" data-reveal>
            <p className="kicker">Contact</p>
            <Lines as="h2" id="contact-title" className="h-contact" text="Let's work together" />
            <p className="lede">Have a product that needs to feel simple? Tell me about it.</p>
            {contact.email ? (
              <a className="email" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            ) : (
              <p className="body" style={{ margin: '2rem 0 1rem' }}>
                Reach me through any of these:
              </p>
            )}
            <ul className="socials">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <footer className="footer">
            <p>
              © {new Date().getFullYear()} {site.name}
            </p>
            <a href="#top">Back to the beginning</a>
          </footer>
        </section>
      </main>
    </>
  );
}
