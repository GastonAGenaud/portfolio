'use client';
import {
  formatPublicationDate,
  toLang,
} from '@/lib/content/publications/format';
import type { Publication } from '@/lib/content/publications/types';

import { Layout } from '@/containers';
import { renderBlock } from '@/containers/publications/blocks';

import { tokens } from '@/locales/tokens';

import '@/locales/i18n';
import GuideVideo from './GuideVideo';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

// The publication comes from the server page, so the client bundle carries
// only the article being read.
const PublicationArticle = ({ publication }: { publication?: Publication }) => {
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const video = publication?.video?.[lang];

  return (
    <Layout>
      <article className="guide-reader max-w-3xl pt-24 pb-24 mx-auto md:pt-32">
        <Link
          href={lang === 'es' ? '/es/publications' : '/publications'}
          className="font-mono text-sm text-accent hover:underline"
        >
          ← {t(tokens.publicationsSectionType.back)}
        </Link>

        {publication ? (
          <>
            <header className="mt-5 mb-6">
              <p className="mb-3 font-mono text-xs text-accent">
                {publication.kind[lang]} ·{' '}
                {formatPublicationDate(publication.date, lang)} ·{' '}
                {publication.readingMinutes}{' '}
                {t(tokens.publicationsSectionType.minutes)}
              </p>
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl text-dark-1">
                {publication.title[lang]}
              </h1>
              <p className="mt-4 text-lg leading-relaxed">
                {publication.summary[lang]}
              </p>
            </header>
            {video && (
              <GuideVideo
                key={video.src}
                lang={lang}
                video={video}
                coupon={publication.day === 1}
              />
            )}
            {publication.day && (
              <details className="guide-index">
                <summary>
                  {lang === 'es' ? 'Ir a una sección' : 'Jump to a section'}
                </summary>
                <nav aria-label={lang === 'es' ? 'Índice' : 'Contents'}>
                  {publication.body[lang].map((block, i) =>
                    block.type === 'h2' ? (
                      <a key={i} href={'#section-' + i}>
                        {block.text}
                      </a>
                    ) : null
                  )}
                </nav>
              </details>
            )}
            {!video && publication.cover && (
              <Image
                src={publication.cover[lang]}
                alt=""
                width={1200}
                height={630}
                priority
                className="w-full h-auto mb-10 border rounded-md border-dark-3/30"
              />
            )}
            {publication.body[lang].map(renderBlock)}
          </>
        ) : (
          <p className="mt-8">{t(tokens.publicationsSectionType.notFound)}</p>
        )}
      </article>
    </Layout>
  );
};

export default PublicationArticle;
