'use client';
import { useExperienceSection } from '@/lib/content/experience';
import { publicationSummaries } from '@/lib/content/publications/summaries';
import { type Answer, train } from '@/lib/portfolio-model';
import { harness, localPath, vera } from '@/lib/site';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Console({ onOpen }: { onOpen: () => void }) {
  const es = useTranslation().i18n.language === 'es',
    lang = es ? 'es' : 'en';
  const { experiences } = useExperienceSection();
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [history, setHistory] = useState<(Answer & { q: string })[]>([]);
  const [cursor, setCursor] = useState(0);
  const path = (url: string) => localPath(url, es);
  const classify = useMemo(
    () =>
      train([
        {
          examples:
            'perfil experiencia años who background career years senior sdet qa automation trayectoria perfil roles',
          text: es
            ? 'Gaston trabaja en automatización desde 2018. Es Senior SDET, QA Lead y DevOps Engineer.'
            : 'Gaston has worked in automation since 2018. He is a Senior SDET, QA Lead and DevOps Engineer.',
          href: path('/cv'),
        },
        {
          examples:
            'testkube kubernetes aws cloud devops infrastructure parallel infraestructura nube docker ci cd k8s pipeline',
          text: es
            ? 'Migró las pruebas E2E a Kubernetes con Testkube para ejecutarlas en paralelo. También recuperó pipelines de GitHub Actions tras una regresión en Node.js.'
            : 'He moved E2E tests to Kubernetes with Testkube for parallel execution and restored GitHub Actions pipelines after a Node.js toolchain regression.',
          href: path('/projects') + '#pipeline',
        },
        {
          examples:
            'vera flaky flakiness inestables analytics dashboard métricas reporter',
          text: es
            ? 'VERA analiza los resultados de Playwright y permite investigar pruebas inestables usando el último intento de cada test.'
            : 'VERA analyzes Playwright results to investigate flaky tests using the final attempt of each test.',
          href: path(vera),
        },
        {
          examples:
            'harness agentes ia ai agents claude guardrails proyecto proyectos projects',
          text: es
            ? 'QA Harness usa hooks para que los agentes investiguen y esperen aprobación humana antes de modificar código.'
            : 'QA Harness uses hooks to require investigation and human approval before an agent edits code.',
          href: harness,
        },
        {
          examples:
            'tools technologies habilidades skills stack herramientas tecnologías frameworks playwright cypress python tipos automatización testing',
          text: es
            ? 'Para web y API trabaja con Playwright, TypeScript y Cypress. Para infraestructura usa AWS, Docker, Kubernetes y Terraform.'
            : 'His web and API toolkit includes Playwright, TypeScript and Cypress. His infrastructure tools include AWS, Docker, Kubernetes and Terraform.',
          href: path('/cv') + '#tools',
        },
        {
          examples:
            'demos demo prueba playground probar tienda ejecutar tests run try regression',
          text: es
            ? 'Podés lanzar tres pruebas de carrito con Chromium y simular una regresión.'
            : 'Run three checkout checks in Chromium and simulate a regression.',
          href: path('/playground'),
        },
        {
          examples:
            'contactar contacto contact interview entrevista meeting contratar remoto remote availability ubicacion location disponible trabajo',
          text: es
            ? 'Gaston está en Buenos Aires y acepta propuestas remotas. Podés pedir una entrevista y esperar su confirmación.'
            : 'Gaston is based in Buenos Aires and open to remote roles. Request a time and wait for confirmation.',
          href: path('/contact') + '#interview',
        },
        ...experiences.map((job) => ({
          examples: job.company + ' ' + job.role,
          href: path('/cv') + '#experience',
          text:
            job.company +
            ' · ' +
            job.started +
            ' – ' +
            job.upto +
            '. ' +
            job.tasks.join(' '),
        })),
        ...publicationSummaries.map((p) => ({
          examples: p.title.es + ' ' + p.title.en + ' ' + p.tags.join(' '),
          text: p.summary[lang],
          href: path('/publications/' + p.slug),
        })),
      ]),
    [lang]
  );
  const help = es
    ? 'Escribí una pregunta o elegí un comando.'
    : 'Ask a question or choose a command.';
  const commands: Record<string, Answer> = {
    help: {
      text: help + ' help · whoami · cv · projects · test · contact · clear',
    },
    whoami: {
      text: 'Gaston Genaud · Senior SDET · QA Lead · DevOps · Buenos Aires',
      href: path('/cv'),
    },
    cv: {
      text: es ? 'CV interactivo' : 'Interactive résumé',
      href: path('/cv'),
    },
    projects: { text: 'VERA · QA Harness · Testkube', href: path('/projects') },
    test: { text: 'QA Playground · Playwright', href: path('/playground') },
    contact: {
      text: es ? 'Pedir entrevista' : 'Request interview',
      href: path('/contact') + '#interview',
    },
  };
  const open = () => {
    onOpen();
    modal.current?.showModal();
    input.current?.focus();
  };
  useEffect(() => {
    const toggle = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Backquote') {
        e.preventDefault();
        if (modal.current?.open) modal.current.close();
        else open();
      }
    };
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, []);
  function submit(raw: string) {
    const q = raw.trim(),
      command = q.toLowerCase();
    if (!q) return;
    if (input.current) input.current.value = '';
    if (command === 'clear') {
      setHistory([]);
      setCursor(0);
      return;
    }
    const result = Object.hasOwn(commands, command)
      ? commands[command]
      : classify(q) ?? {
          text: es
            ? 'No encontré esa información en el portfolio. Probá con “experiencia”, “AWS” o “VERA”.'
            : 'I couldn’t find that in the portfolio. Try “experience”, “AWS” or “VERA”.',
        };
    const log = [...history, { q, text: result.text, href: result.href }].slice(
      -18
    );
    setHistory(log);
    setCursor(log.length);
    input.current?.focus();
  }
  useEffect(() => {
    const box = modal.current?.querySelector('.console-log');
    if (box) box.scrollTop = box.scrollHeight;
  }, [history]);
  return (
    <>
      <button
        type="button"
        aria-label={es ? 'Asistente y terminal' : 'Assistant and terminal'}
        title={es ? 'Asistente y terminal' : 'Assistant and terminal'}
        onClick={open}
      >
        <svg
          width="22"
          height="22"
          aria-hidden
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        >
          <path d="m3 5 7 7-7 7M12 19h10" />
        </svg>
      </button>
      <dialog
        ref={modal}
        aria-label={es ? 'Asistente y terminal' : 'Assistant and terminal'}
        className="gg-search gg-terminal"
      >
        <div className="qa-controls">
          <b>{es ? 'Asistente local' : 'Local assistant'} · Terminal</b>
          <button
            aria-label={es ? 'Cerrar' : 'Close'}
            onClick={() => modal.current?.close()}
          >
            ✕
          </button>
        </div>
        <p>
          {help}{' '}
          {es
            ? 'Responde con datos públicos del CV, proyectos y guías.'
            : 'Answers use public résumé, project and guide information.'}
        </p>
        <div className="terminal-keys">
          {['help', 'cv', 'projects', 'test', 'contact', 'clear'].map((c) => (
            <button key={c} onClick={() => submit(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="console-log" role="log">
          {history.map(({ q, text, href }, i) => (
            <div key={i}>
              <b>› {q}</b>
              <p>{text}</p>
              {href && (
                <a
                  className="gg-link"
                  href={href}
                  onClick={() => modal.current?.close()}
                >
                  {es ? 'Abrir' : 'Open'} ↗
                </a>
              )}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input.current?.value || '');
          }}
        >
          <input
            autoComplete="off"
            ref={input}
            aria-label={es ? 'Pregunta o comando' : 'Question or command'}
            placeholder={
              es ? '¿Qué hizo con Kubernetes?' : 'How did he use Kubernetes?'
            }
            maxLength={240}
            onKeyDown={(e) => {
              if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                const i = Math.max(
                  0,
                  Math.min(
                    history.length,
                    cursor + (e.key === 'ArrowUp' ? -1 : 1)
                  )
                );
                setCursor(i);
                e.currentTarget.value = history[i]?.q || '';
              }
            }}
          />
          <button className="gg-primary" type="submit">
            {es ? 'Enviar' : 'Send'}
          </button>
        </form>
      </dialog>
    </>
  );
}
