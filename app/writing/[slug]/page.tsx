import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { site } from '@/content/site';

export function generateStaticParams() {
  return site.posts.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = site.posts.find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = site.posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const date = new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <main className="article" id="main">
      <Link href="/#writing" className="article-back">
        Back to {site.name}
      </Link>
      <p className="meta" style={{ marginTop: '3rem' }}>
        {date}, {post.readMinutes} min read
      </p>
      <h1 className="article-title">{post.title}</h1>
      <p className="lede" style={{ marginTop: '1.5rem' }}>
        {post.excerpt}
      </p>
      {post.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.body.map((b, i) => (
            <p key={i}>{b}</p>
          ))}
        </section>
      ))}
      <footer className="article-foot">
        <p>Written by {site.name}, {site.role}.</p>
        <Link className="btn btn-primary" href="/#contact">
          Get in touch
        </Link>
      </footer>
    </main>
  );
}
