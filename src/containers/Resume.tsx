'use client';
import { profileTitle, resume } from '@/lib/site';

import { About, Experience, Skills } from '@/containers';

import Image from 'next/image';
import { useTranslation } from 'react-i18next';
export default function Resume() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  return (
    <>
      <div className="resume-owner">
        <Image
          alt="Gaston Genaud"
          src="/about/founder.jpg"
          priority
          width={134}
          height={134}
        />
        <div>
          <h2 className="gg-sub">Gaston Genaud</h2>
          <p>{profileTitle} · Buenos Aires</p>
          <a className="gg-primary mt-6" download href={resume(es)}>
            {es ? 'Descargar CV' : 'Download resume'} · PDF
          </a>
        </div>
      </div>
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
