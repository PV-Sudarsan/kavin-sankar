import { site } from '@/content/site';
import { Shell } from '@/components/Shell';
import { SnapGame } from '@/components/sections/SnapGame';
import { ProjectPreview } from '@/components/sections/ProjectPreview';
import { Lines } from '@/components/sections/Lines';
import { CaseLink } from '@/components/sections/CaseLink';
import { ContactForm } from '@/components/sections/ContactForm';
import { toolLogo } from '@/lib/toolIcons';
import { ServiceIcon } from '@/components/sections/ServiceIcon';

const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
// the cut-out's real proportions, so the image reserves its space before it loads
const PORTRAIT = { w: 926, h: 1233 };

export default function Home() {
  const { contact, about, services, process, ideas } = site;
  const socials = [
    { label: 'Dribbble', href: contact.dribbble },
    { label: 'Behance', href: contact.behance },
    { label: 'LinkedIn', href: contact.linkedin },
    { label: 'Résumé', href: contact.resume },
  ].filter((s) => s.href);
  const toolGroups = [
    { id: 'design', label: 'Design and development' },
    { id: 'ai', label: 'Artificial intelligence' },
  ] as const;

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Shell />
      <main id="main" className="content">
        <section id="top" className="stop hero" data-stop aria-labelledby="main-title">
          <div className="panel" data-reveal>
            <p className="kicker">
              {site.role}, based in {site.location}
            </p>
            <Lines as="h1" id="main-title" className="h-hero" text={site.name} />
            <p className="tagline">{site.tagline}</p>
            <p className="lede">{site.description}</p>
            <div className="row">
              <a className="btn btn-primary" href="#work" data-magnetic>
                See my work
              </a>
              <a className="btn" href="#contact" data-magnetic>
                Start a conversation
              </a>
            </div>
          </div>
          <figure className="flat-only hero-portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.portrait} alt={site.portraitAlt} width={PORTRAIT.w} height={PORTRAIT.h} fetchPriority="high" />
          </figure>
          <div className="flat-only marquee" aria-hidden="true">
            <div>
              {[0, 1].map((k) => (
                <span key={k}>
                  {site.disciplines.map((n) => (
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
              <Lines as="h2" id="about-title" className="h-section" text={about.heading} />
              <p className="subhead">{about.subheading}</p>
              {about.body.map((b, i) => (
                <p key={i} className="body">
                  {b}
                </p>
              ))}
            </div>
            <div className="about-side">
              <div className="profile tilt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={site.portrait} alt="" width={PORTRAIT.w} height={PORTRAIT.h} loading="lazy" />
                <div>
                  <p className="profile-name">{site.name}</p>
                  <p className="meta">
                    {site.role} based in {site.location}
                  </p>
                  <p className="profile-line">{site.profile.line}</p>
                  <p className="badge">{site.profile.availability}</p>
                </div>
              </div>
              <dl className="stats">
                {site.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              {toolGroups.map((g) => (
                <div key={g.id} className="tool-group">
                  <h3 className="mini">{g.label}</h3>
                  <ul className="chips">
                    {site.tools
                      .filter((t) => t.group === g.id)
                      .map((t) => (
                        <li key={t.name} title={t.use}>
                          <ToolMark name={t.name} />
                          {t.name}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
              <SnapGame />
            </div>
          </div>
        </section>

        <section id="services" className="stop" data-stop aria-labelledby="services-title">
          <div className="panel" data-reveal>
            <p className="kicker">Services</p>
            <Lines as="h2" id="services-title" className="h-section" text={services.heading} />
            <p className="lede">{services.intro}</p>
            <ul className="services">
              {services.items.map((s) => (
                <li key={s.title}>
                  <span className="service-badge">
                    <ServiceIcon name={s.icon} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ul>
            <blockquote className="belief">
              <p>{services.belief}</p>
            </blockquote>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title">
          <header className="work-head">
            <h2 id="work-title" className="h-section">
              Selected works
            </h2>
            <p className="lede">{site.worksIntro}</p>
          </header>
          {site.projects.map((p, i) => (
            <article key={p.slug} className={`stop project project-${p.kind}`} data-stop aria-labelledby={`p-${p.slug}`}>
              <div className="panel" data-reveal>
                <p className="kicker">
                  Selected work, {i + 1} of {site.projects.length}
                </p>
                <Lines as="h3" id={`p-${p.slug}`} className="h-project" text={p.title} />
                <ul className="tags" aria-label="Categories">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className="headline">{p.headline}</p>
                <p className="body">{p.summary}</p>
                <p className="row">
                  <CaseLink slug={p.slug} title={p.title} />
                  {p.href ? (
                    <a className="btn" href={p.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                      {p.hrefLabel}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </p>
              </div>
              <div className="flat-only tilt">
                <ProjectPreview project={p} />
              </div>
            </article>
          ))}
        </section>

        <section id="process" className="stop" data-stop aria-labelledby="process-title">
          <div className="panel" data-reveal>
            <p className="kicker">Process</p>
            <Lines as="h2" id="process-title" className="h-section" text={process.heading} />
            <p className="lede">{process.intro}</p>
            <ol className="steps">
              {process.steps.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p className="step-line">{s.line}</p>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="experience" className="stop" data-stop aria-labelledby="exp-title">
          <div className="panel" data-reveal>
            <p className="kicker">Experience</p>
            <Lines as="h2" id="exp-title" className="h-section" text="My design journey" />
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
            <h3 className="mini expertise-title">Core expertise</h3>
            <dl className="expertise">
              {site.expertise.map((e) => (
                <div key={e.title}>
                  <dt>{e.title}</dt>
                  <dd>{e.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="writing" className="stop" data-stop aria-labelledby="writing-title">
          <div className="panel" data-reveal>
            <p className="kicker">Writing</p>
            <Lines as="h2" id="writing-title" className="h-section" text={ideas.heading} />
            <p className="lede">{ideas.intro}</p>
            <ul className="ideas">
              {ideas.items.map((it) => (
                <li key={it.title}>
                  {it.href ? (
                    <a href={it.href}>
                      <h3>{it.title}</h3>
                    </a>
                  ) : (
                    <h3>
                      {it.title} <span className="soon">Coming soon</span>
                    </h3>
                  )}
                  <p className="meta">{it.tags.join(', ')}</p>
                  <p className="body">{it.summary}</p>
                </li>
              ))}
            </ul>
            <h3 className="mini">Published notes</h3>
            <ul className="posts">
              {site.posts.map((p) => (
                <li key={p.slug}>
                  <a href={`/writing/${p.slug}/`}>
                    <h4>{p.title}</h4>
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
            <Lines as="h2" id="contact-title" className="h-contact" text={contact.heading} />
            <p className="lede">{contact.body}</p>
            <p className="badge">{contact.availability}</p>
            <ContactForm email={contact.email} />
            {contact.email ? (
              <p className="body direct">
                Prefer a direct conversation? <a href={`mailto:${contact.email}`}>Email me at {contact.email}</a>
              </p>
            ) : null}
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

function ToolMark({ name }: { name: string }) {
  const l = toolLogo(name);
  if (!l) return null;
  return (
    <svg className="tool-mark" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path d={l.path} fill={l.dark ? 'currentColor' : l.hex} />
    </svg>
  );
}
