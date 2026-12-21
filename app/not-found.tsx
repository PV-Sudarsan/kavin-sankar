import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/content/site';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="article" id="main">
      <Link href="/" className="article-back">
        Back to {site.name}
      </Link>
      <p className="meta" style={{ marginTop: '3rem' }}>
        Error 404
      </p>
      <h1 className="article-title">This page isn’t here</h1>
      <p className="lede" style={{ marginTop: '1.5rem' }}>
        The link may be old, or the address may have a typo. The work, the writing and the contact details are all on the home page.
      </p>
      <footer className="article-foot">
        <Link className="btn btn-primary" href="/#work">
          See the work
        </Link>
      </footer>
    </main>
  );
}
