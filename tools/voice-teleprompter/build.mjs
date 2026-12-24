// Builds the data and reference videos of the voice teleprompter.
//
//   npm pack cmu-pronouncing-dictionary@3.0.0 && tar xzf *.tgz   (any folder)
//   node tools/voice-teleprompter/build.mjs --cmu <folder>/package --out <dir> [--videos]
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { direction } from './direction.mjs';
import { phonetics } from './phonetics.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const option = (name) => process.argv[process.argv.indexOf(`--${name}`) + 1];
const out = path.resolve(option('out'));
const { say, missing, weak } = await phonetics(option('cmu'));
mkdirSync(path.join(out, 'v'), { recursive: true });

const read = (file) => readFileSync(path.join(root, file), 'utf8');
const round = (n) => Math.round(n * 100) / 100;
const bare = (w) =>
  w
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

// How the voice moves at the end of a sentence: up on yes/no questions, down otherwise.
const ending = (text) => {
  if (!/\?["”]?$/.test(text)) return 'd';
  const clauses = text.split(/,|\band\b|\bbut\b/).map((c) => c.trim());
  if (
    clauses.some((c) =>
      /^(is|are|do|does|did|can|could|would|will|should|have|has|was|were)\b/i.test(
        c
      )
    )
  )
    return 'u';
  return /\b(what|which|who|how|where|when|why)\b/i.test(text) ? 'd' : 'u';
};

// Without hand-made direction, the stress falls on the last content word of each phrase.
const autoStress = (words) => {
  const marks = new Set();
  let last = -1;
  words.forEach((w, i) => {
    if (!weak[bare(w)] && bare(w).length > 2) last = i;
    if (/[,.;:?!)]["”]?$/.test(w) || i === words.length - 1) {
      if (last >= 0) marks.add(last);
      last = -1;
    }
  });
  return marks;
};

// Line = { t: words, p: respelling per word, m: stressed words, k: ending, s/e: times }
const makeLine = (text, start, end, marks) => {
  const words = text.split(/\s+/);
  return {
    t: text,
    p: words.map((w, i) => say(w, i, words) || '-').join(' '),
    m: [...(marks ?? autoStress(words))],
    k: ending(text),
    s: round(start),
    e: round(end),
  };
};

const sentences = (text) => text.split(/(?<=[.?!]["”]?)\s+(?=["“A-Z])/);
const weight = (text) => text.length + 5;

const stories = {
  1: JSON.parse(read('scripts/guide-videos/shorts/story.json')),
  ...JSON.parse(read('scripts/guide-videos/shorts/episodes.json')),
};
const raw = read('tools/narration-recorder/app/narration-data.js');
const { videos } = JSON.parse(
  raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)
);
const seconds = (t) => t.split(':').reduce((a, n) => a * 60 + Number(n), 0);
const pad = (n) => String(n).padStart(2, '0');

const shorts = Object.entries(stories).map(([day, story]) => {
  const id = `d${pad(day)}`;
  const cues = read(`public/publications/qa-ai/shorts/${id}-en.vtt`)
    .trim()
    .split(/\n\n/)
    .slice(1)
    .map((c) => {
      const [times, ...text] = c.split('\n');
      const [s, e] = times.split(' --> ').map(seconds);
      return { s, e, text: text.join(' ') };
    });
  let c = 0;
  const scenes = story.en.map((text, i) => {
    const from = cues[c].s;
    let seen = cues[c].text;
    while (seen !== text) {
      seen += ' ' + cues[++c]?.text;
      if (seen.length > text.length)
        throw new Error(`${id} scene ${i}: captions do not match`);
    }
    const to = cues[c++].e - 0.36; // voice.py leaves 0.42 s of silence after each line
    const [tone, ...stress] = direction[day][i].split(' ');
    const wanted = stress.map((x) => ({
      word: x.split('#')[0].toLowerCase(),
      nth: Number(x.split('#')[1] ?? 1),
    }));
    const count = {};
    const parts = sentences(text);
    const total = parts.reduce((a, p) => a + weight(p), 0);
    let at = from;
    const lines = parts.map((part) => {
      const marks = new Set();
      part.split(/\s+/).forEach((w, k) => {
        const b = bare(w);
        count[b] = (count[b] ?? 0) + 1;
        const hit = wanted.find((x) => x.word === b && x.nth === count[b]);
        if (hit) {
          hit.done = true;
          marks.add(k);
        }
      });
      const start = at;
      at += ((to - from) * weight(part)) / total;
      return makeLine(part, start, at, marks);
    });
    const lost = wanted.filter((x) => !x.done);
    if (lost.length)
      throw new Error(
        `${id} scene ${i}: no such word ${lost.map((x) => x.word)}`
      );
    return { tone, es: story.es[i], s: round(from), e: round(to), lines };
  });
  return {
    id: `corto-${pad(day)}`,
    day: Number(day),
    title: videos.find((v) => v.day === +day && v.lang === 'en').title,
    scenes,
  };
});

const guides = videos
  .filter((v) => v.lang === 'en')
  .map((v) => {
    const es = videos.find((x) => x.day === v.day && x.lang === 'es');
    const scenes = v.slides.map((slide, i) => {
      const lines = slide.paragraphs
        .flat()
        .map((x) => makeLine(x.text, x.start, x.end));
      const tone =
        i === 0
          ? 'C'
          : /mistake|fell short|limit/i.test(slide.section)
          ? 'S'
          : i === v.slides.length - 1
          ? 'A'
          : /example/i.test(slide.section)
          ? 'C'
          : 'E';
      return {
        tone,
        h: slide.section,
        es: es.slides[i].paragraphs
          .flat()
          .map((x) => x.text)
          .join(' '),
        s: lines[0].s,
        e: lines.at(-1).e,
        lines,
      };
    });
    return { id: `guia-${pad(v.day)}`, day: v.day, title: v.title, scenes };
  });

writeFileSync(path.join(out, 'cortos.json'), JSON.stringify(shorts));
writeFileSync(path.join(out, 'guias.json'), JSON.stringify(guides));
copyFileSync(path.join(here, 'index.html'), path.join(out, 'index.html'));
console.log(`${shorts.length} shorts, ${guides.length} guides`);
console.log(
  'not in dictionary:',
  [...missing].map(([w, n]) => `${w}(${n})`).join(' ') || 'none'
);

if (process.argv.includes('--videos')) {
  for (const [list, folder, args] of [
    [
      shorts,
      'shorts',
      ['-vf', 'scale=640:-2', '-crf', '29', '-g', '24', '-b:a', '64k'],
    ],
    [
      guides,
      'videos',
      ['-vf', 'scale=854:-2', '-crf', '33', '-g', '150', '-b:a', '32k'],
    ],
  ]) {
    for (const { id, day } of list) {
      const file = path.join(out, 'v', `${id}.mp4`);
      if (existsSync(file)) continue;
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-i',
        path.join(
          root,
          `public/publications/qa-ai/${folder}/d${pad(day)}-en.mp4`
        ),
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-ac',
        '1',
        ...args,
        '-movflags',
        '+faststart',
        file,
      ]);
    }
  }
}
