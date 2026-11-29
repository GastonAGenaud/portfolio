import { newsletterIssues } from '@/lib/content/newsletter';
import { seoData } from '@/lib/content/portfolio';
import { publications } from '@/lib/content/publications';

import type { MetadataRoute } from 'next';

const base = seoData.url.replace(/\/$/, '');

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
  { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.5 },
  ...publications.map((p) => ({
    url: `${base}/publications/${p.slug}`,
    lastModified: p.date,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  })),
  ...newsletterIssues.map((issue) => ({
    url: `${base}/newsletter/${issue.slug}`,
    lastModified: issue.date,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  })),
];

export default sitemap;
