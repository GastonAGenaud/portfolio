import { socialLinks } from '@/lib/content/portfolio';
import { SocialSectionType } from '@/lib/types/sections';

export const socialSection: SocialSectionType = {
  socialLinks: [
    {
      name: 'Lightroom',
      icon: 'fa-brands:adobe',
      url: socialLinks.lightroom,
    },
    {
      name: 'GitHub',
      icon: 'tabler:brand-github',
      url: socialLinks.github,
    },
    {
      name: 'Instagram',
      icon: 'mdi:instagram',
      url: socialLinks.instagram,
    },
    {
      name: 'LinkedIn',
      icon: 'lucide:linkedin',
      url: socialLinks.linkedin,
    },
  ],
};
