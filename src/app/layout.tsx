import { seoData } from '@/lib/content/portfolio';
import PersonaProvider, { type Persona } from '@/lib/hooks/use-persona';
import ThemeProvider from '@/lib/hooks/use-theme';
import { language } from '@/lib/site-meta';
import fontVariables from '@/lib/utils/fonts';

import Cursor from '@/components/ui/Cursor';
import Metrics from '@/containers/Metrics';

import Provider from '@/locales/Provider';

import '../styles/globals.css';
import '../styles/portfolio.css';
import '../styles/qa.css';
import '../styles/home.css';
import '../styles/guides.css';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

export const metadata: Metadata = {
  title: seoData.title,
  authors: [
    {
      name: seoData.author,
    },
  ],
  description: seoData.description,
  keywords: seoData.keywords.join(','),
  metadataBase: new URL(seoData.url),
  alternates: {
    canonical: seoData.url,
  },
  openGraph: {
    type: 'website',
    url: seoData.url,
    title: seoData.title,
    description: seoData.description,
    images: seoData.image,
    siteName: seoData.title,
  },
  twitter: {
    card: 'summary_large_image',
    title: seoData.title,
    description: seoData.description,
    images: seoData.image,
    site: seoData.url,
  },
  icons: [
    {
      rel: 'apple-touch-icon',
      sizes: '120x120',
      url: '/favicons/apple-touch-icon.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '512x512',
      url: '/favicons/android-chrome-512x512.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '192x192',
      url: '/favicons/android-chrome-192x192.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      url: '/favicons/favicon-32x32.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      url: '/favicons/favicon-16x16.png',
    },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = (await headers()).get('x-portfolio-path');
  const initialPersona: Persona =
    path === '/studio'
      ? 'creative'
      : path === '/servicios'
      ? 'services'
      : 'engineer';
  const lang = await language();
  return (
    <html
      lang={lang}
      className="dark scroll-smooth motion-reduce:scroll-auto"
      data-persona={initialPersona}
      suppressHydrationWarning
    >
      <head>
        <script src="/scripts/no-flash.js" async />
      </head>
      <body className={`text-text bg-bg ${fontVariables}`}>
        <a className="gg-skip" href="#main">
          {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
        </a>
        <Metrics />
        <Cursor className="hidden dark:lg:block" />
        <Provider lang={lang}>
          <PersonaProvider initialPersona={initialPersona}>
            <ThemeProvider>{children}</ThemeProvider>
          </PersonaProvider>
        </Provider>
      </body>
    </html>
  );
}
