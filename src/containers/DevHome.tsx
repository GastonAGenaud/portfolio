'use client';
import { publicationSummaries } from '@/lib/content/publications/summaries';
import { harness, localPath, resume, vera } from '@/lib/site';

import { Experience, Layout } from '@/containers';

import Pipeline from './Pipeline';
import { useTranslation } from 'react-i18next';

export default function DevHome() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es',
    lang = es ? 'es' : 'en';
  const path = (url: string) => localPath(url, es);
  const guides = publicationSummaries
    .filter((p) => /^(vera-|qa-ai-28-|qa-ai-29-)/.test(p.slug))
    .reverse();
  return (
    <Layout>
      <section id="hero" className="gg-hero">
        <div className="gg-intro">
          <div>
            <p className="gg-kicker">Gaston Genaud · Buenos Aires</p>
            <h1>
              {es
                ? 'Pruebas en las que podés confiar.'
                : 'Tests your team can trust.'}
            </h1>
            <p className="gg-role">Senior SDET · QA Lead · DevOps</p>
            <p className="gg-copy">
              {es
                ? 'Automatizo pruebas hace más de 8 años. Lidero equipos de QA y uso Playwright y Kubernetes en AWS para detectar fallas antes de publicar.'
                : 'I have 8+ years in test automation. I lead QA teams and use Playwright and Kubernetes on AWS to catch failures before release.'}
            </p>
            <div className="gg-actions">
              <a
                className="gg-primary"
                href={resume(es)}
                target="_blank"
                rel="noreferrer"
              >
                {es ? 'Ver CV en PDF' : 'View My Resume'}
              </a>
              <a className="gg-link" href={path('/contact')}>
                {es ? 'Contactarme' : 'Contact me'} →
              </a>
            </div>
            <p className="mt-4 text-sm">
              {es ? 'Disponible para trabajo remoto' : 'Open to remote roles'}
            </p>
          </div>
          <div className="gg-visual">
            <Pipeline compact />
          </div>
        </div>
        <div id="projects" className="gg-cases">
          <a href={path(vera)}>
            <strong>VERA ↗</strong>
            <span>
              {es
                ? 'De una ejecución de Playwright a un ranking de pruebas inestables.'
                : 'From isolated Playwright runs to a ranking of flaky tests.'}
            </span>
          </a>
          <a href={harness}>
            <strong>QA Harness ↗</strong>
            <span>
              {es
                ? 'Aprobación humana antes de que un agente de IA modifique código.'
                : 'Human approval before AI coding agents can edit a file.'}
            </span>
          </a>
        </div>
      </section>
      <div className="gg-row">
        <a href={path('/playground')}>
          {es
            ? 'Ejecutar Playwright en QA Playground'
            : 'Run Playwright in QA Playground'}{' '}
          →
        </a>
        <a href={path('/contact') + '#interview'}>
          {es ? 'Pedir entrevista' : 'Request an interview'} →
        </a>
      </div>
      <Experience />
      <div id="about" className="gg-row">
        <a id="skills" href={path('/cv')}>
          {es
            ? 'Ver CV interactivo y herramientas'
            : 'Explore résumé and tools'}{' '}
          →
        </a>
        <a href={path('/projects')}>
          {es ? 'Casos y resultados de QA' : 'Case studies and QA results'} →
        </a>
      </div>
      <section className="gg-section" id="publications">
        <h2 className="heading-secondary">
          {es ? 'Guías seleccionadas' : 'Selected guides'}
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
          {es ? 'Ver las guías' : 'All guides'} ({publicationSummaries.length})
          →
        </a>
      </section>
      <section className="gg-section" id="contact">
        <h2 className="heading-secondary">
          {es ? '¿Trabajamos juntos?' : 'Let’s work together'}
        </h2>
        <a className="gg-primary" href={path('/contact')}>
          {es ? 'Contactarme' : 'Contact me'} →
        </a>
      </section>
    </Layout>
  );
}
