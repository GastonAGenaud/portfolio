import { seoData, socialLinks } from './content/portfolio';
import { baseUrl, localPath, profileTitle, Section, sections } from './site';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

export const language = async () =>
  (await headers()).get('x-portfolio-lang') === 'es' ? 'es' : 'en';
export async function pageMeta(
  path: string,
  name: string,
  description: string,
  image = seoData.image,
  date?: string
): Promise<Metadata> {
  const es = (await language()) === 'es';
  const canonical = baseUrl + localPath(path, es);
  const title =
    path === '/' ? 'Gaston Genaud | ' + name : name + ' | Gaston Genaud';
  const common = { title, description, images: [image] };
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: baseUrl + path,
        es: baseUrl + localPath(path, true),
        'x-default': baseUrl + path,
      },
    },
    openGraph: {
      ...common,
      url: canonical,
      locale: es ? 'es_AR' : 'en_US',
      ...(date
        ? { type: 'article', publishedTime: date }
        : { type: 'website' }),
    },
    twitter: { ...common, card: 'summary_large_image' },
  };
}
export async function sectionMeta(path: Section) {
  const info = sections[path],
    es = (await language()) === 'es';
  return pageMeta(
    path,
    info[es ? 1 : 0],
    info[es ? 3 : 2],
    '/social/' + (path.slice(1) || 'dev') + '-' + (await language()) + '.png'
  );
}
export async function StructuredData({
  article,
}: {
  article?: {
    headline: string;
    datePublished: string;
    url: string;
    description: string;
    image: string;
  };
}) {
  const person = {
    '@type': 'Person',
    name: 'Gaston Genaud',
    jobTitle: profileTitle,
    image: baseUrl + '/about/founder.jpg',
    url: baseUrl,
    sameAs: [socialLinks.github, socialLinks.linkedin],
  };
  const data = article
    ? {
        '@type': 'TechArticle',
        ...article,
        author: person,
        inLanguage: await language(),
      }
    : person;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          ...data,
        }).replace(/</g, '\\u003c'),
      }}
    />
  );
}
