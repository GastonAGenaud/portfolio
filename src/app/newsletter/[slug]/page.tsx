import { getNewsletterIssue } from '@/lib/content/newsletter';

import NewsletterArticle from '@/containers/newsletter/NewsletterArticle';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const issue = getNewsletterIssue((await params).slug);
  if (!issue) return {};
  return {
    title: `${issue.title} | Gaston Genaud`,
    description: issue.summary,
    alternates: { canonical: `/newsletter/${issue.slug}` },
    openGraph: {
      type: 'article',
      title: issue.title,
      description: issue.summary,
      publishedTime: issue.date,
      locale: issue.lang === 'es' ? 'es_AR' : 'en_US',
    },
  };
};

const Page = async ({ params }: Props) => {
  if (!getNewsletterIssue((await params).slug)) notFound();
  return <NewsletterArticle slug={(await params).slug} />;
};

export default Page;
