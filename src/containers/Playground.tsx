'use client';
import { type Check, checks, type Report, type Update } from '@/lib/playground';
import { localPath } from '@/lib/site';

import VeraPanel, { saveRun } from './VeraPanel';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Playground() {
  const es = useTranslation().i18n.language === 'es',
    lang = es ? 'es' : 'en';
  const [regression, setRegression] = useState(false);
  const [cooling, setCooling] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [steps, setSteps] = useState<Check[]>([]);
  const [report, setReport] = useState<Report>();
  const [browser, setBrowser] = useState('');
  const controller = useRef<AbortController>();
  const failed = steps.some((r) => r.status === 'failed');
  function reset() {
    setSteps([]);
    setReport(undefined);
    setBrowser('');
    setError('');
  }
  async function run() {
    if (running) return;
    reset();
    setRunning(true);
    setCooling(true);
    setTimeout(() => setCooling(false), 3300);
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 32000);
    try {
      const response = await fetch(
        '/api/playground?mode=' + (regression ? 'regression' : 'normal'),
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          signal: abort.signal,
        }
      );
      if (response.status === 429) {
        setError(
          es
            ? 'Hay una ejecución en curso. Reintentá en unos segundos.'
            : 'Runner busy. Retry in a few seconds.'
        );
        return;
      }
      if (!response.ok || !response.body) throw Error();
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = '',
        done = false;
      while (!done) {
        const part = await reader.read();
        if (part.done) break;
        buffer += part.value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const event: Update = JSON.parse(line);
          if (event.type === 'error') throw Error();
          if (event.type === 'ready') setBrowser(event.browser);
          if (event.type === 'step')
            setSteps((prev) => [...prev, event.result]);
          if (event.type === 'report') {
            setReport(event.report);
            saveRun(event.report);
            done = true;
          }
        }
      }
      if (!done) throw Error();
    } catch {
      setError(
        abort.signal.aborted
          ? es
            ? 'Ejecución interrumpida.'
            : 'Run cancelled.'
          : es
          ? 'No se pudo completar la prueba. Volvé a intentar.'
          : 'Could not complete the run. Please retry.'
      );
    } finally {
      clearTimeout(timeout);
      setRunning(false);
    }
  }
  return (
    <>
      <p className="qa-lead">
        {es
          ? 'Ejecutá Playwright en Chromium. Probá el carrito con un cupón del 10 % y activá una regresión para ver qué prueba la detecta.'
          : 'Run Playwright in Chromium. Test a 10% coupon, then introduce a regression to see which check catches it.'}
      </p>
      <section className="qa-console" aria-label="Playwright">
        <div className="qa-controls">
          <div>
            <p className="gg-kicker">checkout.spec.ts</p>
            <h2>{es ? 'Carrito de entradas' : 'Ticket checkout'}</h2>
          </div>
          <label>
            <input
              type="checkbox"
              checked={regression}
              disabled={running}
              onChange={(e) => {
                reset();
                setRegression(e.target.checked);
              }}
            />
            {es ? 'Simular regresión' : 'Simulate regression'}
          </label>
          <button
            type="button"
            className="gg-primary"
            disabled={cooling && !running}
            onClick={() => (running ? controller.current?.abort() : run())}
          >
            {running
              ? es
                ? 'Cancelar'
                : 'Cancel'
              : es
              ? 'Ejecutar pruebas'
              : 'Run tests'}
          </button>
        </div>
        <p className="qa-note">
          {regression
            ? es
              ? 'La versión con el error descuenta solo el 5 %. El valor esperado sigue siendo 180.'
              : 'This version discounts only 5%. The expected total remains 180.'
            : es
            ? 'Dos entradas de 100. El cupón debería descontar 20.'
            : 'Two tickets at 100 each. The coupon should take 20 off.'}
        </p>
        <div className="qa-status" role="status">
          {error ||
            (report
              ? failed
                ? es
                  ? 'Regresión detectada'
                  : 'Regression detected'
                : es
                ? 'Todas las pruebas pasaron'
                : 'All tests passed'
              : running
              ? browser
                ? 'Chromium ' + browser
                : es
                ? 'Iniciando Chromium…'
                : 'Starting Chromium…'
              : es
              ? 'Listo para ejecutar'
              : 'Ready to run')}
          <span>
            {steps.length} / 3 {report && ' · ' + report.durationMs + ' ms'}
          </span>
        </div>
        <ol className="qa-list">
          {checks.map((check, i) => {
            const result = steps[i];
            return (
              <li key={check.id} data-status={result?.status}>
                <span className="qa-dot" aria-hidden>
                  {result ? (result.status === 'passed' ? '✓' : '×') : i + 1}
                </span>
                <div>
                  <b>{check[lang]}</b>
                  {result && (
                    <span className="sr-only">
                      {result.status === 'passed'
                        ? es
                          ? 'Aprobada'
                          : 'Passed'
                        : es
                        ? 'Fallida'
                        : 'Failed'}
                    </span>
                  )}
                  <p>
                    {es ? 'Total esperado' : 'Expected total'} {check.expected}
                    {result &&
                      ' · ' + (es ? 'Obtenido ' : 'Actual ') + result.actual}
                  </p>
                </div>
                <span>
                  {result
                    ? result.durationMs + ' ms'
                    : running && i === steps.length
                    ? '…'
                    : '—'}
                </span>
              </li>
            );
          })}
        </ol>
        {report && (
          <div className="qa-controls">
            <span>Chromium {report.browser}</span>
            <a
              className="gg-link"
              href={
                'data:application/json;charset=utf-8,' +
                encodeURIComponent(JSON.stringify(report, null, 2))
              }
              download="playwright-report.json"
            >
              {es ? 'Descargar reporte' : 'Download report'} ↓
            </a>
          </div>
        )}
        <details className="gg-details">
          <summary>
            {es ? 'Ver el código de la verificación' : 'See the assertion'}
          </summary>
          <pre>{`await page.locator('#coupon').click()
const actual = await page.locator('#total').innerText()
expect(actual).toBe('180')`}</pre>
        </details>
      </section>
      <VeraPanel />
      <a className="gg-link" href={localPath('/projects', es) + '#pipeline'}>
        {es ? 'Explorar el pipeline' : 'Explore the pipeline'} →
      </a>
    </>
  );
}
