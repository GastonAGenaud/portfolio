'use client';
import { useProjectsSection } from '@/lib/content/projects';
import { harness, localPath, vera, veraApp } from '@/lib/site';

import Pipeline from './Pipeline';
import VeraPanel from './VeraPanel';
import { useTranslation } from 'react-i18next';

export default function Work() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  const { projects } = useProjectsSection();
  return (
    <>
      <section id="pipeline" className="gg-intro">
        <div>
          <h2 className="gg-sub">
            {es
              ? 'Pruebas en paralelo con Testkube'
              : 'Parallel tests with Testkube'}
          </h2>
          <p>
            {es
              ? 'Para escalar la suite de punta a punta, migré la ejecución a Kubernetes con Testkube. Separar los grupos de pruebas permite ejecutarlos al mismo tiempo y revisar cada falla por separado.'
              : 'To scale end-to-end testing I moved execution to Kubernetes with Testkube. Splitting the suite into groups lets them run in parallel and makes failures easier to isolate.'}
          </p>
          <p className="mt-5">
            {es
              ? 'Elegí una etapa del ejemplo para explorar el flujo.'
              : 'Select a step to explore this example workflow.'}
          </p>
        </div>
        <Pipeline />
      </section>
      <section className="gg-section">
        <h2 className="gg-sub">
          {es ? 'Decisiones de ingeniería' : 'Engineering decisions'}
        </h2>
        <a className="gg-item" href={localPath(vera, es)}>
          <span>
            <b>VERA</b>
            <br />
            {es
              ? 'Conservar el último intento para no contar dos veces una prueba con reintentos.'
              : 'Keep the final attempt to avoid counting retries as separate tests.'}
          </span>
          ↗
        </a>
        <a className="gg-link" href={veraApp}>
          {es ? 'Iniciar sesión en VERA' : 'Sign in to VERA'} ↗
        </a>
        <a className="gg-item" href={harness}>
          <span>
            <b>QA Harness</b>
            <br />
            {es
              ? 'Separar investigación y edición. Los hooks bloquean cambios hasta que una persona aprueba el informe.'
              : 'Separate investigation from editing. Hooks block changes until a human approves the report.'}
          </span>
          ↗
        </a>
        <details className="gg-details">
          <summary>GitHub Actions · Node.js</summary>
          <p>
            {es
              ? 'Una regresión en el entorno de Node.js dejó pipelines bloqueados durante horas. Corregí el entorno para recuperar las ejecuciones. Para diagnosticar un caso similar, compará la versión y la instalación de dependencias con la última ejecución correcta antes de cambiar los tests.'
              : 'A Node.js toolchain regression blocked pipelines for hours. I fixed the environment to restore CI. To diagnose a similar incident, compare the runtime and dependency installation against the last successful build before editing tests.'}
          </p>
        </details>
      </section>
      <VeraPanel compact />
      <section className="gg-section">
        <h2 className="gg-sub">{es ? 'Más proyectos' : 'More projects'}</h2>
        {projects
          .filter(
            (p) =>
              !p.repo?.endsWith('/qa-harness') &&
              !p.repo?.endsWith('/tv-remote')
          )
          .map((p) => (
            <a className="gg-item" key={p.url} href={p.repo || p.url}>
              <span>
                {p.name}
                <small className="block mt-1 text-sm text-text">
                  {p.tags.join(' · ')}
                </small>
              </span>
              ↗
            </a>
          ))}
        <a className="gg-link mt-6" href={localPath('/lab', es)}>
          TV·REMOTE · Lab →
        </a>
      </section>
    </>
  );
}
