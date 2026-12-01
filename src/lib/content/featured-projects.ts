import { FeaturedProjectsSectionType } from '@/lib/types/sections';
import { getId } from '@/lib/utils/helper';

import { tokens } from '@/locales/tokens';

import { useTranslation } from 'react-i18next';

export const useFeaturedProjectsSection = (): FeaturedProjectsSectionType => {
  const { t, i18n } = useTranslation();
  const isSpanish = i18n.language?.startsWith('es');

  const featuredProjectsSection: FeaturedProjectsSectionType = {
    title: t(tokens.featuredProjectsSectionType.title),
    projects: [
      {
        id: getId(),
        name: t(tokens.featuredProjectsSectionType.projects[0].name),
        description: t(
          tokens.featuredProjectsSectionType.projects[0].description
        ),
        tasks: t(tokens.featuredProjectsSectionType.projects[0].tasks),
        url: 'https://github.com/GastonAGenaud/qa-harness/blob/main/docs/user-manual.md',
        repo: 'https://github.com/GastonAGenaud/qa-harness',
        img: '/projects/10.png',
        tags: ['Claude Code', 'AI Agents', 'Guardrails', 'Node.js'],
      },
      {
        id: getId(),
        name: t(tokens.featuredProjectsSectionType.projects[2].name),
        description: t(
          tokens.featuredProjectsSectionType.projects[2].description
        ),
        tasks: t(tokens.featuredProjectsSectionType.projects[2].tasks),
        // el README (en el idioma del sitio) es el tutorial: requisitos, prueba local y despliegue propio
        url: isSpanish
          ? 'https://github.com/GastonAGenaud/tv-remote/blob/main/README.es.md'
          : 'https://github.com/GastonAGenaud/tv-remote#readme',
        repo: 'https://github.com/GastonAGenaud/tv-remote',
        img: '/projects/tv-remote.png',
        video: isSpanish
          ? '/projects/tv-remote-es.mp4'
          : '/projects/tv-remote-en.mp4',
        tags: ['Python', 'WebSocket', 'Web Audio', 'Docker', 'Tailscale'],
      },
      {
        id: getId(),
        name: t(tokens.featuredProjectsSectionType.projects[1].name),
        description: t(
          tokens.featuredProjectsSectionType.projects[1].description
        ),
        tasks: t(tokens.featuredProjectsSectionType.projects[1].tasks),
        url: 'https://github.com/GastonAGenaud/cypress-cucumber',
        img: '/projects/08.png',
        tags: ['Cypress', 'Cucumber', 'BDD', 'TDD', 'JavaScript'],
      },
    ],
  };

  return featuredProjectsSection;
};
