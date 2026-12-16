import { getPublication } from '@/lib/content/publications';
import { baseUrl, localPath } from '@/lib/site';
import { language, pageMeta, StructuredData } from '@/lib/site-meta';

import PublicationArticle from '@/containers/publications/PublicationArticle';

import { notFound } from 'next/navigation';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const p = getPublication((await params).slug),
    lang = await language();
  return p
    ? pageMeta(
        '/publications/' + p.slug,
        p.title[lang],
        p.summary[lang],
        p.cover?.[lang] || '/social/publications-' + lang + '.png',
        p.date
      )
    : {};
}
export default async function Page({ params }: Props) {
  const p = getPublication((await params).slug),
    lang = await language();
  if (!p) notFound();
  return (
    <>
      <StructuredData
        article={{
          headline: p.title[lang],
          datePublished: p.date,
          description: p.summary[lang],
          url: baseUrl + localPath('/publications/' + p.slug, lang === 'es'),
          image: new URL(
            p.cover?.[lang] || '/social/publications-' + lang + '.png',
            baseUrl
          ).href,
        }}
      />
      <PublicationArticle publication={p} />
    </>
  );
}
