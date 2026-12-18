import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, Instrument_Sans } from 'next/font/google';
import { site } from '@/content/site';
import './globals.css';
import './flat.css';

const display = Big_Shoulders({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name }],
  openGraph: { title: `${site.name}, ${site.role}`, description: site.description, type: 'website', url: '/' },
  twitter: { card: 'summary_large_image', title: `${site.name}, ${site.role}`, description: site.description },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = { themeColor: '#05060B', width: 'device-width', initialScale: 1 };

// Runs before first paint: marks JS as on and applies the saved flat-view theme (light unless the visitor chose dark).
const THEME_BOOT =
  "document.documentElement.classList.add('js');try{document.documentElement.dataset.theme=localStorage.getItem('ks-theme')==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}";

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  sameAs: [site.contact.dribbble, site.contact.behance, site.contact.linkedin].filter(Boolean),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="pending" data-theme="light" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <noscript>
          <style>{`.loader,.hud,.progress,.letterbox{display:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        {children}
      </body>
    </html>
  );
}
