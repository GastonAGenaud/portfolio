'use client';
import { publicationSummaries } from '@/lib/content/publications/summaries';
import { localPath, profileTitle, resume } from '@/lib/site';

import VeniPromo from '@/components/Modals/VeniPromo';
import Signature from '@/components/ui/Signature';
import { Experience, Layout } from '@/containers';

import HomeProducts from './HomeProducts';
import PhotoSelection from './PhotoSelection';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

export default function DevHome() {
  const es = useTranslation().i18n.language === 'es',
    lang = es ? 'es' : 'en';
  const path = (url: string) => localPath(url, es);
  const guides = publicationSummaries
    .filter((p) => /^(vera-|qa-ai-28-|qa-ai-29-)/.test(p.slug))
    .reverse();
  return (
    <Layout className="personal">
      <section id="hero" className="identity">
        <div className="portrait">
          <Image
            src="/about/founder.jpg"
            alt="Gaston Genaud"
            width={880}
            height={1100}
            priority
          />
          <Signature className="portrait-sign" aria-hidden="true" />
        </div>
        <div className="intro-text">
          <p className="gg-kicker availability">
            Buenos Aires, Argentina
            <span className="hidden sm:inline">
              · {es ? 'Trabajo remoto' : 'Open to remote roles'}
            </span>
          </p>
          <h1>
            Gaston <span>Genaud</span>
          </h1>
          <p className="gg-role">{profileTitle}</p>
          <p className="statement">
            {es
              ? 'Encuentro las fallas antes de que lleguen a tus usuarios.'
              : 'I catch failures before they reach your users.'}
          </p>
          <p className="gg-copy">
            {es
              ? 'Lidero equipos de QA y llevo más de 8 años automatizando pruebas. Uso Playwright y Kubernetes en AWS para probar en paralelo cada cambio.'
              : 'I’ve spent over 8 years automating tests. Today I lead QA teams and run tests in parallel with Playwright and Kubernetes on AWS.'}
          </p>
          <div className="gg-actions">
            <a className="gg-primary" href={path('/cv')}>
              {es ? 'Ver mi CV' : 'View my resume'} →
            </a>
            <a className="gg-link" href={path('/contact') + '#interview'}>
              {es ? 'Pedir entrevista' : 'Request an interview'} ↗
            </a>
          </div>
          <a className="pdf-link" href={resume(es)} download>
            {es ? 'Descargar CV' : 'Download resume'} (PDF) ↓
          </a>
        </div>
      </section>
      <div className="jump-row">
        <a href="#photography" className="jump-photo">
          <span className="miniprints" aria-hidden>
            {['54', '35', '92'].map((n) => (
              <Image
                key={n}
                src={'/gallery/hero/print-' + n + '.webp'}
                alt=""
                width={48}
                height={58}
              />
            ))}
          </span>
          {es ? 'Explorar mi fotografía' : 'Explore my photography'} ↓
        </a>
        <a href={path('/playground')}>
          <span aria-hidden className="code-mark">
            &gt;_
          </span>
          {es
            ? 'Ejecutar pruebas en QA Playground'
            : 'Run tests in QA Playground'}{' '}
          →
        </a>
      </div>
      <HomeProducts es={es} />
      <PhotoSelection es={es} />
      <section id="about" className="work-summary">
        <Experience />
        <div id="skills" className="gg-row">
          <a href={path('/cv') + '#tools'}>
            {es ? 'Ver mis herramientas' : 'Explore my toolkit'} →
          </a>
          <a href={path('/projects') + '#pipeline'}>
            {es ? 'Recorrer el pipeline en AWS' : 'Explore the AWS pipeline'} →
          </a>
        </div>
      </section>
      <section className="gg-section" id="publications">
        <h2 className="heading-secondary">
          {es ? 'Guías de QA e IA' : 'QA and AI guides'}
        </h2>
        {guides.map((p) => (
          <a
            className="gg-item"
            href={path('/publications/' + p.slug)}
            key={p.slug}
          >
            <span>{p.title[lang]}</span>
            <span aria-hidden>↗</span>
          </a>
        ))}
        <a className="gg-link mt-6" href={path('/publications')}>
          {es ? 'Explorar las guías' : 'Browse all guides'} (
          {publicationSummaries.length}) →
        </a>
      </section>
      <section className="gg-section" id="contact">
        <h2 className="heading-secondary">
          {es ? '¿Trabajamos juntos?' : 'Let’s work together'}
        </h2>
        <div className="gg-actions">
          <a className="gg-primary" href={path('/contact')}>
            {es ? 'Contame tu proyecto' : 'Tell me about your project'} →
          </a>
          <a className="gg-link" href={path('/contact') + '#interview'}>
            {es ? 'Proponer una entrevista' : 'Request an interview'} ↗
          </a>
        </div>
      </section>
      <VeniPromo />
    </Layout>
  );
}
