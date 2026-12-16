'use client';
import { footerSection } from '@/lib/content/footer';

import Signature from '@/components/ui/Signature';

import SocialLinks from '../Social/SocialLinks';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { i18n } = useTranslation();
  return (
    <footer className="max-w-lg mx-auto mb-5 font-mono text-xs text-center">
      <div className="flex flex-wrap justify-center gap-x-6 mb-5">
        <a
          className="gg-link"
          id="courses"
          href="https://academy-frontend-kappa.vercel.app/"
        >
          {i18n.language === 'es' ? 'Cursos' : 'Courses'} ↗
        </a>
        <a className="gg-link" href="https://veniaver.com/?ref=portfolio">
          Vení a Ver ↗
        </a>
        <a className="gg-link" href="https://thevirginia.site/">
          The Virginia ↗
        </a>
      </div>
      <a
        className="gg-link mr-4"
        href={i18n.language === 'es' ? '/es/lab' : '/lab'}
      >
        Lab
      </a>
      <SocialLinks className="flex justify-center gap-3 mb-3 md:hidden" />
      <a
        href={footerSection.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${footerSection.title} Gaston Genaud`}
        className="group inline-flex items-center gap-2 transition hover:text-accent"
      >
        <span>{footerSection.title}</span>
        <Signature className="signature h-8 w-auto text-accent transition-transform duration-500 group-hover:scale-[1.03]" />
      </a>
    </footer>
  );
};

export default Footer;
