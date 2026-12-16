'use client';
import verified from '@/lib/content/qa-results.json';
import type { Report } from '@/lib/playground';
import { localPath, vera } from '@/lib/site';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const key = 'portfolio.playground.reports.v1';
const actions = 'https://github.com/GastonAGenaud/portfolio/actions';
type CI = { id: number; state: string; startedAt: string; counts?: number[] };
function history(): Report[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(data))
      return data
        .filter(
          (r) =>
            r &&
            Number.isFinite(r.durationMs) &&
            Array.isArray(r.results) &&
            r.results.length === 3 &&
            r.results.every(
              (s: { status: string }) =>
                s && ['passed', 'failed'].includes(s.status)
            )
        )
        .slice(0, 10);
  } catch {
    /* Storage may be disabled. */
  }
  return [];
}
export function saveRun(report: Report) {
  const runs = [report, ...history()].slice(0, 10);
  try {
    localStorage.setItem(key, JSON.stringify(runs));
  } catch {
    /* Storage may be disabled. */
  }
  window.dispatchEvent(new CustomEvent(key, { detail: runs }));
}
export default function VeraPanel({ compact = false }: { compact?: boolean }) {
  const es = useTranslation().i18n.language === 'es';
  const [runs, setRuns] = useState<Report[]>([]);
  const [ci, setCI] = useState<CI>();
  useEffect(() => {
    let active = true;
    const update = (event?: Event) =>
      setRuns(event instanceof CustomEvent ? event.detail : history());
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/quality');
        const body = await res.json();
        if (active && body.id) setCI(body);
      } catch {
        /* Keep the last verified results. */
      }
    };
    update();
    void refresh();
    const timer = setInterval(refresh, 120000);
    window.addEventListener(key, update);
    window.addEventListener('storage', update);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener(key, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  const totals = runs.flatMap((r) => r.results);
  const pass = totals.filter((s) => s.status === 'passed').length;
  const counts = ci?.counts;
  return (
    <section className="vera-panel gg-section" id="qa">
      <div className="qa-controls">
        <h2 className="gg-sub">
          VERA · {es ? 'Resultados de QA' : 'QA results'}
        </h2>
        <a className="gg-link" href={localPath(vera, es)}>
          {es ? 'Cómo funciona' : 'How it works'} ↗
        </a>
      </div>
      <p>
        {es
          ? 'Las últimas diez ejecuciones de este navegador se actualizan al terminar cada prueba. Incluyen las regresiones simuladas.'
          : 'The last ten runs in this browser update as tests finish. Simulated regressions are included.'}
      </p>
      {runs.length ? (
        <>
          <div className="qa-summary">
            <b>
              {Math.round((100 * pass) / totals.length)}%{' '}
              <small>{es ? 'aprobadas' : 'passed'}</small>
            </b>
            <b>
              {runs.length} <small>{es ? 'ejecuciones' : 'runs'}</small>
            </b>
            <b>
              {Math.round(
                runs.reduce((s, r) => s + r.durationMs, 0) / runs.length
              )}{' '}
              ms <small>{es ? 'promedio' : 'average'}</small>
            </b>
          </div>
          <ol className="qa-history">
            {runs.map((r) => (
              <li key={r.startedAt}>
                <time dateTime={r.startedAt}>
                  {new Date(r.startedAt).toLocaleTimeString(
                    es ? 'es-AR' : 'en-US'
                  )}
                </time>
                <span>
                  {r.regression
                    ? es
                      ? 'Regresión'
                      : 'Regression'
                    : 'Checkout'}
                </span>
                <span>
                  {r.results.filter((s) => s.status === 'passed').length}/3
                </span>
                <span>{r.durationMs} ms</span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="qa-note">
          {es
            ? 'Todavía no hay ejecuciones en este navegador.'
            : 'No runs in this browser yet.'}
        </p>
      )}
      {compact && (
        <a className="gg-primary" href={localPath('/playground', es)}>
          {es ? 'Abrir QA Playground' : 'Open QA Playground'} →
        </a>
      )}
      <h3 className="qa-heading">
        Playwright · {es ? 'Suite del portfolio' : 'Portfolio suite'}
      </h3>
      {ci && (
        <a className="gg-link" href={actions + '/runs/' + ci.id}>
          GitHub Actions · {ci.state} · {ci.startedAt.slice(0, 10)} ↗
        </a>
      )}
      {counts ? (
        <p>
          {counts[0]} {es ? 'pasaron' : 'passed'} · {counts[1]}{' '}
          {es ? 'fallaron' : 'failed'} · {counts[2]}{' '}
          {es ? 'omitidas' : 'skipped'}
        </p>
      ) : (
        <>
          <p>
            {es
              ? 'Última verificación local de la build de producción. Envío de contacto simulado.'
              : 'Last local verification of the production build. Contact submission mocked.'}
          </p>
          {verified.map((run) => (
            <div className="gg-result" key={run.project}>
              <b>{run.project}</b>
              <progress
                aria-label={run.project}
                value={run.passed}
                max={Math.max(1, run.passed + run.failed)}
              />
              <span>
                {run.passed} {es ? 'pasaron' : 'passed'} · {run.failed}{' '}
                {es ? 'fallaron' : 'failed'} · {run.skipped}{' '}
                {es ? 'sin ejecutar' : 'skipped'}
              </span>
              <time>{run.date}</time>
            </div>
          ))}
        </>
      )}
      <a className="gg-link" href={actions + '/workflows/qa.yml'}>
        {es ? 'Ver historial de CI' : 'View CI history'} ↗
      </a>
    </section>
  );
}
