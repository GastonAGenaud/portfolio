'use client';
import { useExperienceSection } from '@/lib/content/experience';

import Timeline from './Timeline';
import { useTranslation } from 'react-i18next';

export default function Experience() {
  const es = useTranslation().i18n.language === 'es';
  return (
    <section id="experience" className="gg-section">
      <h2 className="gg-sub">{useExperienceSection().title}</h2>
      <p className="gg-copy">
        {es
          ? 'Desde 2018 trabajo en automatización para banca, salud y comercio electrónico. Pasé de escribir pruebas a liderar equipos y definir cómo validamos cada entrega.'
          : 'Since 2018, I’ve worked in test automation for banking, healthcare and e-commerce. I started by writing tests and now lead teams and define how we verify each release.'}
      </p>
      <Timeline />
    </section>
  );
}
