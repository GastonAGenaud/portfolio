import { seoData } from '@/lib/content/portfolio';

import type { MetadataRoute } from 'next';

const base = seoData.url.replace(/\/$/, '');

const robots = (): MetadataRoute.Robots => ({
  rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
  sitemap: `${base}/sitemap.xml`,
  host: base,
});

export default robots;
