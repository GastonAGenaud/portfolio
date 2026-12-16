import { newsletterIssues } from '@/lib/content/newsletter';
import { publications } from '@/lib/content/publications';
import { baseUrl, localPath, sections } from '@/lib/site';

import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...[false, true].flatMap((es) => [
      ...Object.keys(sections).map((path) => ({
        url: baseUrl + localPath(path, es),
        priority: path === '/' ? 1 : 0.8,
      })),
      ...publications.map((p) => ({
        url: baseUrl + localPath('/publications/' + p.slug, es),
        lastModified: p.date,
      })),
    ]),
    ...newsletterIssues.map((p) => ({
      url: baseUrl + '/newsletter/' + p.slug,
      lastModified: p.date,
    })),
  ];
}
