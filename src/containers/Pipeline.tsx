'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Pipeline({ compact = false }: { compact?: boolean }) {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  const [stage, select] = useState(1);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (stage < 3) select(stage + 1);
      else play(false);
    }, 1800);
    return () => clearTimeout(id);
  }, [playing, stage]);
  const steps = [
    [
      'GitHub Actions',
      es
        ? 'El cambio de código dispara la suite de pruebas.'
        : 'A code change triggers the test suite.',
    ],
    [
      'Testkube',
      es
        ? 'Testkube coordina las ejecuciones en Kubernetes.'
        : 'Testkube coordinates test runs on Kubernetes.',
    ],
    [
      'Kubernetes',
      es
        ? 'Los pods ejecutan grupos de pruebas en paralelo.'
        : 'Pods run groups of tests in parallel.',
    ],
    [
      es ? 'Resultados' : 'Results',
      es
        ? 'CI reúne resultados y evidencia para investigar fallas.'
        : 'CI collects results and evidence to investigate failures.',
    ],
  ];
  const node = (index: number) => (
    <button
      type="button"
      aria-pressed={stage === index}
      onClick={() => {
        play(false);
        select(index);
      }}
    >
      {steps[index][0]}
    </button>
  );
  return (
    <div
      className="gg-flow"
      role="group"
      aria-label={es ? 'Diagrama interactivo de CI' : 'Interactive CI diagram'}
    >
      <div className="gg-kicker">
        {compact
          ? 'CI/CD'
          : es
          ? 'Ejecución en paralelo'
          : 'Parallel execution'}{' '}
        · AWS
      </div>
      <div className={playing ? 'gg-pipe active' : 'gg-pipe'} data-step={stage}>
        {node(0)}
        <i />
        {node(1)}
        <i />
        {node(2)}
        <svg aria-hidden viewBox="0 0 300 32" preserveAspectRatio="none">
          <path d="M150 0V32M150 0V16H50V32M150 16H250V32" />
        </svg>
        <div className="gg-pods" aria-hidden>
          {['01', '02', '03'].map((n) => (
            <span key={n}>Pod {n}</span>
          ))}
        </div>
        <svg
          aria-hidden
          viewBox="0 0 300 32"
          preserveAspectRatio="none"
          style={{ transform: 'rotate(180deg)' }}
        >
          <path d="M150 0V32M150 0V16H50V32M150 16H250V32" />
        </svg>
        {node(3)}
      </div>
      <p aria-live="polite">{steps[stage][1]}</p>
      <button
        className="flow-play"
        type="button"
        onClick={() => {
          if (!playing) select(0);
          play(!playing);
        }}
      >
        {playing
          ? es
            ? 'Pausar'
            : 'Pause'
          : es
          ? 'Animar arquitectura AWS'
          : 'Animate AWS architecture'}
      </button>
    </div>
  );
}
