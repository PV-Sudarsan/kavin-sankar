import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { site } from '@/content/site';
import { CaseStudyBody } from '@/components/sections/CaseStudyBody';

export function generateStaticParams() {
  return site.projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = site.projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: `${p.title}: ${p.type}, designed in ${p.tool} by ${site.name}.` } : {};
}

/** A project's case study as its own page: for direct links, sharing and search. */
export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = site.projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const project = site.projects[i];
  const next = site.projects[(i + 1) % site.projects.length];
  return (
    <main className="article case-page" id="main">
      <Link href={`/#p-${project.slug}`} className="article-back">
        Back to {site.name}
      </Link>
      <CaseStudyBody project={project} headingId="case-title" />
      <footer className="article-foot">
        <p>
          Next: <Link href={`/work/${next.slug}/`}>{next.title}</Link>
        </p>
        <Link className="btn" href="/#contact">
          Get in touch
        </Link>
      </footer>
    </main>
  );
}
