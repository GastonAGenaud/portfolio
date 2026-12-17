'use client';
import {
  formatPublicationDate,
  toLang,
} from '@/lib/content/publications/format';
import { shortSeconds } from '@/lib/content/publications/qa-ai-series/shorts';
import { publicationSummaries as publications } from '@/lib/content/publications/summaries';
import type {
  Lang,
  PublicationSummary,
} from '@/lib/content/publications/types';

import { tokens } from '@/locales/tokens';

import FeaturedGuide from './publications/FeaturedGuide';
import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const topics = [
  ['Todas', 'All', 0, 31],
  ['Fundamentos', 'Foundations', 1, 7],
  ['Agentes', 'Agents', 8, 14],
  ['Evaluación', 'Evaluation', 15, 21],
  ['Riesgos y rendimiento', 'Risk & performance', 22, 27],
  ['CI y producción', 'CI & production', 28, 31],
  ['Otros proyectos', 'Other projects', 0, 0],
] as const;
// Lowercase and strip accents so "evaluacion" finds "evaluación".
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Both languages are indexed, so a search in Spanish also works while the
// site is shown in English (and the other way round).
const LANGS: Lang[] = ['es', 'en'];

const searchableText = (p: PublicationSummary) =>
  normalize(
    [
      ...LANGS.flatMap((lang) => [
        p.title[lang],
        p.summary[lang],
        p.kind[lang],
        p.keywords?.[lang] ?? '',
      ]),
      p.tags.join(' '),
    ].join(' ')
  );

const searchIndex = publications.map((p) => ({ p, text: searchableText(p) }));

const Publications = () => {
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const [topic, setTopic] = useState(0);
  const es = lang === 'es';
  const [query, setQuery] = useState('');

  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const [, , from, to] = topics[topic];
  const matches = searchIndex
    .filter(
      ({ p, text }) =>
        (p.day ?? 0) >= from &&
        (p.day ?? 0) <= to &&
        terms.every((term) => text.includes(term))
    )
    .map(({ p }) => p);
  return (
    <section id="publications" className="max-w-5xl mx-auto">
      <FeaturedGuide lang={lang} />
      <h2 className="mt-8 mb-4 font-semibold text-dark-1">
        {es ? 'Explorá por tema' : 'Browse by topic'}
      </h2>
      <div
        className="guide-options"
        role="group"
        aria-label={es ? 'Tema' : 'Topic'}
      >
        {topics.map((item, i) => (
          <button
            type="button"
            key={item[0]}
            aria-pressed={topic === i}
            onClick={() => setTopic(i)}
          >
            {item[es ? 0 : 1]}
          </button>
        ))}
      </div>
      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            role="searchbox"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              es ? 'Buscar tema o herramienta' : 'Search by topic or tool'
            }
            aria-label={t(tokens.publicationsSectionType.search)}
            className="w-full px-4 py-3 pr-12 font-mono text-sm duration-200 border rounded-md bg-bg-secondary border-dark-3/30 text-dark-2 placeholder:text-text focus:border-accent focus:outline-none"
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t(tokens.publicationsSectionType.clearSearch)}
              className="absolute inset-y-0 right-0 px-4 font-mono text-lg text-accent hover:opacity-70 focus:outline-none"
            >
              ×
            </button>
          )}
        </div>
        <p
          className="mt-2 font-mono text-xs min-h-[1rem] text-accent"
          aria-live="polite"
        >
          {matches.length > 0
            ? `${matches.length} ${t(
                matches.length === 1
                  ? tokens.publicationsSectionType.result
                  : tokens.publicationsSectionType.results
              )}`
            : t(tokens.publicationsSectionType.noResults)}
        </p>
      </div>

      <ol className="guide-catalog">
        {matches.map((p) => (
          <li key={p.slug}>
            <Link
              prefetch={false}
              href={(es ? '/es' : '') + '/publications/' + p.slug}
            >
              <span className="guide-no">
                {p.day ? String(p.day).padStart(2, '0') : '↗'}
              </span>
              <div>
                <span className="guide-label">
                  {p.day
                    ? topics.find(
                        ([, , start, end], i) =>
                          i > 0 && start <= (p.day ?? 0) && end >= (p.day ?? 0)
                      )?.[es ? 0 : 1]
                    : formatPublicationDate(p.date, lang)}{' '}
                  · {p.readingMinutes} min
                  {p.day && (
                    <span className="guide-clip">
                      <span aria-hidden>▶ </span>
                      {es ? 'Corto' : 'Short'} · {shortSeconds(p.day, lang)} s
                    </span>
                  )}
                </span>
                <h3>{p.title[lang]}</h3>
                <p>{p.summary[lang]}</p>
              </div>
              <span aria-hidden>→</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Publications;
