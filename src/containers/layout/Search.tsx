'use client';
import { useProjectsSection } from '@/lib/content/projects';
import { publicationSummaries } from '@/lib/content/publications/summaries';
import { localPath, sections } from '@/lib/site';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export default function Search({ onOpen }: { onOpen: () => void }) {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es',
    lang = es ? 'es' : 'en';
  const [query, setQuery] = useState(''),
    dialog = useRef<HTMLDialogElement>(null);
  const { projects } = useProjectsSection();
  const show = () => {
    onOpen();
    setQuery('');
    dialog.current?.showModal();
    dialog.current?.querySelector('input')?.focus();
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onOpen]);
  const title = es ? 'Buscar' : 'Search';
  const entries = [
    ...Object.entries(sections).map(([url, text]) => ({
      title: text[es ? 1 : 0],
      href: localPath(url, es),
      keywords: text.join(' '),
    })),
    {
      title: 'Testkube · Kubernetes · GitHub Actions',
      href: localPath('/projects', es) + '#pipeline',
      keywords: 'CI/CD AWS',
    },
    ...projects.map((p) => ({
      title: p.name,
      href: p.repo || p.url,
      keywords: p.tags.join(' '),
    })),
    ...publicationSummaries.map((p) => ({
      title: p.title[lang],
      href: localPath('/publications/' + p.slug, es),
      keywords: [p.title.es, p.title.en, ...p.tags, p.summary[lang]].join(' '),
    })),
  ];
  const terms = normalize(query.trim()).split(/\s+/);
  const results = entries.filter((e) =>
    terms.every((t) => normalize(e.title + ' ' + e.keywords).includes(t))
  );
  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={title + ' ⌘K'}
        aria-keyshortcuts="Meta+k Control+k"
      >
        <svg
          aria-hidden
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 7 7" />
        </svg>
        <span className="hidden xl:inline ml-2">⌘K</span>
      </button>
      <dialog
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            dialog.current?.close();
          }
        }}
        aria-label={title}
        ref={dialog}
        className="gg-search"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="p-5">
          <div className="flex gap-2">
            <input
              type="search"
              aria-label={title}
              placeholder={
                es
                  ? 'Proyectos, guías y herramientas'
                  : 'Projects, guides and tools'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 grow p-3 bg-bg text-dark-1"
            />
            <button
              aria-label={es ? 'Cerrar' : 'Close'}
              onClick={() => dialog.current?.close()}
            >
              ✕
            </button>
          </div>
          <div className="mt-4" aria-live="polite">
            {!results.length && (es ? 'Sin resultados' : 'No results')}
            {results.map((e) => (
              <a
                className="block p-3 hover:text-accent"
                key={e.title}
                href={e.href}
                onClick={() => dialog.current?.close()}
              >
                {e.title}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
