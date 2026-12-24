import episodes from '../../../../../scripts/guide-videos/shorts/episodes.json';
import pilot from '../../../../../scripts/guide-videos/shorts/story.json';
import type {
  Block,
  Lang,
  Localized,
  Publication,
  PublicationVideo,
} from '../types';
import { practice } from './practice';
import { hasOwnVoice, shortSeconds } from './shorts';
import { SERIES_TOTAL, toSummary } from './summary';
import type { SeriesGuide } from './types';

const labels = {
  es: {
    diagram: 'Cómo encaja',
    diagramAlt: 'Diagrama',
    textVersion: 'Ver el diagrama en texto',
    requirements: 'Requisitos',
    setup: 'Preparación',
    steps: 'Paso a paso',
    example: 'Ejemplo resuelto',
    mistakes: 'Errores comunes',
    checklist: 'Cómo verificar el resultado',
    faq: 'Preguntas frecuentes',
    pitfall: 'Lo que la IA no hizo bien',
    previous: 'Anterior',
    next: 'Siguiente',
    footer: (day: number) =>
      `Día ${day} de ${SERIES_TOTAL} de la serie **31 días de QA + IA**.`,
  },
  en: {
    diagram: 'How it fits together',
    diagramAlt: 'Diagram',
    textVersion: 'Show the diagram as text',
    requirements: 'Requirements',
    setup: 'Setup',
    steps: 'Step by step',
    example: 'Worked example',
    mistakes: 'Common mistakes',
    checklist: 'How to verify your result',
    faq: 'Frequently asked questions',
    pitfall: 'Where AI fell short',
    previous: 'Previous',
    next: 'Next',
    footer: (day: number) =>
      `Day ${day} of ${SERIES_TOTAL} of the **31 days of QA + AI** series.`,
  },
};

// Keep the scripts on the server. Only this lesson's transcript reaches the player.
const scripts: Record<number, Localized<string[]>> = { 1: pilot, ...episodes };

const video = (day: number, lang: Lang): PublicationVideo => {
  const name = `d${String(day).padStart(2, '0')}-${lang}`;
  const source = (folder: 'shorts' | 'videos') => {
    const base = `/publications/qa-ai/${folder}/${name}`;
    return {
      src: base + '.mp4',
      captions: base + '.vtt',
      poster: base + '.jpg',
    };
  };
  return {
    ...source('videos'),
    short: {
      ...source('shorts'),
      seconds: shortSeconds(day, lang),
      ownVoice: hasOwnVoice(day, lang),
      transcript: scripts[day][lang].join(' '),
    },
  };
};

const installation = [
  'Promptfoo',
  'https://www.promptfoo.dev/docs/installation/',
];
const cli = [
  'Promptfoo CLI',
  'https://www.promptfoo.dev/docs/usage/command-line/',
];
const references: Record<number, string[]> = {
  3: installation,
  4: installation,
  8: cli,
  10: ['Playwright MCP', 'https://github.com/microsoft/playwright-mcp'],
  11: ['Playwright Test Agents', 'https://playwright.dev/docs/test-agents'],
  18: cli,
  20: cli,
  28: [
    'GitHub Actions',
    'https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax',
  ],
  29: [
    'GitHub Actions',
    'https://docs.github.com/en/actions/how-tos/write-workflows/build-and-test/building-and-testing-nodejs',
  ],
};

const paragraphs = (texts: string[]): Block[] =>
  texts.map((text) => ({ type: 'p', text }));

const body = (
  guide: SeriesGuide,
  lang: Lang,
  previous?: SeriesGuide,
  next?: SeriesGuide
): Block[] => {
  const l = labels[lang];
  const blocks: Block[] = [
    ...paragraphs(guide.intro[lang]),
    { type: 'h2', text: l.diagram },
    {
      type: 'image',
      src: guide.diagramImage.light,
      darkSrc: guide.diagramImage.dark,
      alt: `${l.diagramAlt}: ${guide.title[lang]}`,
      width: guide.diagramImage.width,
      height: guide.diagramImage.height,
      textVersion: { label: l.textVersion, text: guide.diagram },
    },
    { type: 'h2', text: l.requirements },
    { type: 'list', items: guide.requirements[lang] },
  ];

  const exercise = practice[guide.day]?.[lang];
  if (exercise) {
    blocks.unshift({
      type: 'exercise',
      ...exercise,
      label:
        lang === 'es' ? 'Ver una posible respuesta' : 'Show a possible answer',
    });
  }
  const reference = references[guide.day];
  if (reference)
    blocks.push({
      type: 'p',
      text: `[${
        lang === 'es' ? 'Documentación oficial' : 'Official documentation'
      } · ${reference[0]}](${reference[1]})`,
    });
  if (guide.snippets?.length) {
    blocks.push({ type: 'h2', text: l.setup });
    guide.snippets.forEach((snippet) =>
      blocks.push({
        type: 'code',
        code: snippet.code,
        lang: snippet.lang,
        caption: snippet.caption?.[lang],
      })
    );
  }

  if (guide.extra) {
    blocks.push(
      { type: 'h2', text: guide.extra[lang].title },
      { type: 'list', items: guide.extra[lang].items }
    );
  }

  blocks.push({ type: 'h2', text: l.steps });
  guide.steps[lang].forEach((step, i) => {
    const detail = guide.details[lang][i];
    blocks.push(
      { type: 'h3', text: `${i + 1}. ${detail.title}` },
      { type: 'p', text: step },
      ...paragraphs(detail.body)
    );
  });

  blocks.push(
    { type: 'h2', text: l.example },
    ...paragraphs(guide.example[lang]),
    { type: 'h2', text: l.mistakes },
    { type: 'list', items: guide.mistakes[lang] },
    { type: 'h2', text: l.checklist },
    { type: 'list', items: guide.checklist[lang] },
    { type: 'h2', text: l.pitfall },
    { type: 'note', text: guide.pitfall[lang] },
    { type: 'h2', text: l.faq }
  );
  guide.faq[lang].forEach(({ q, a }) =>
    blocks.push({ type: 'h3', text: q }, { type: 'p', text: a })
  );
  blocks.push({ type: 'p', text: l.footer(guide.day) });

  const root = lang === 'es' ? '/es/publications' : '/publications';
  const nav = [
    previous &&
      `← ${l.previous}: [${previous.title[lang]}](${root}/${previous.slug})`,
    next && `${l.next}: [${next.title[lang]}](${root}/${next.slug}) →`,
  ].filter((text): text is string => Boolean(text));
  blocks.push(...paragraphs(nav));

  return blocks;
};

export const toPublication = (
  guide: SeriesGuide,
  index: number,
  all: SeriesGuide[]
): Publication => {
  const previous = all[index - 1];
  const next = all[index + 1];
  return {
    ...toSummary(guide),
    video: { es: video(guide.day, 'es'), en: video(guide.day, 'en') },
    body: {
      es: body(guide, 'es', previous, next),
      en: body(guide, 'en', previous, next),
    },
  };
};
