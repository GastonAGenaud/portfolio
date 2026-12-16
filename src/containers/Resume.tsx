'use client';
import { resume } from '@/lib/site';

import { About, Experience, Skills } from '@/containers';

import { useTranslation } from 'react-i18next';
export default function Resume() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  return (
    <>
      <h2 className="gg-sub">Gaston Genaud</h2>
      <p>Senior SDET · QA Lead · DevOps · Buenos Aires</p>
      <a className="gg-primary mt-6" href={resume(es)}>
        {es ? 'Descargar CV' : 'Download résumé'} · PDF
      </a>
      <Experience />
      <About />
      <details className="gg-details" id="tools">
        <summary>
          {es ? 'Herramientas y habilidades' : 'Tools and skills'}
        </summary>
        <Skills />
      </details>
    </>
  );
}
