// English words written the way a Spanish speaker would read them.
// Capitals carry the stress; function words use their weak form.
import path from 'node:path';

const V = {
  AA: 'a',
  AE: 'a',
  AH: 'a',
  AO: 'o',
  AW: 'au',
  AY: 'ai',
  EH: 'e',
  ER: 'er',
  EY: 'ei',
  IH: 'i',
  IY: 'ii',
  OW: 'ou',
  OY: 'oi',
  UH: 'u',
  UW: 'uu',
};
const C = {
  B: 'b',
  CH: 'ch',
  D: 'd',
  DH: 'dh',
  F: 'f',
  G: 'g',
  HH: 'h',
  JH: 'dj',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  NG: 'ng',
  P: 'p',
  R: 'r',
  S: 's',
  SH: 'sh',
  T: 't',
  TH: 'th',
  V: 'v',
  W: 'w',
  Y: 'i',
  Z: 'z',
  ZH: 'zh',
};
const onsets = new Set(
  'P R,P L,B R,B L,T R,D R,K R,K L,G R,G L,F R,F L,TH R,SH R,S P,S T,S K,S M,S N,S L,S W,T W,D W,K W,G W,P Y,B Y,F Y,V Y,K Y,M Y,HH Y,N Y,S P R,S P L,S T R,S K R,S K W,S K Y'.split(
    ','
  )
);
const accent = { a: 'Á', e: 'É', i: 'Í', o: 'Ó', u: 'Ú' };

export const weak = {
  a: 'a',
  an: 'an',
  the: 'dha',
  to: 'ta',
  of: 'av',
  and: 'an',
  for: 'fer',
  from: 'from',
  at: 'at',
  as: 'az',
  or: 'or',
  can: 'ken',
  you: 'iu',
  your: 'ior',
  it: 'it',
  is: 'iz',
  are: 'ar',
  was: 'waz',
  were: 'wer',
  that: 'dhat',
  than: 'dhen',
  but: 'bat',
  in: 'in',
  on: 'on',
  with: 'widh',
  do: 'du',
  does: 'daz',
  would: 'wud',
  could: 'kud',
  should: 'shud',
  we: 'wi',
  he: 'hi',
  she: 'shi',
  me: 'mi',
  be: 'bi',
  my: 'mai',
  i: 'ai',
  if: 'if',
  its: 'its',
  has: 'haz',
  have: 'hav',
  had: 'had',
  by: 'bai',
  this: 'dhis',
  so: 'sou',
  they: 'dhei',
  them: 'dhem',
  their: 'dher',
  there: 'dher',
};
const fixed = {
  ai: 'ei-ÁI',
  qa: 'kiu-ÉI',
  sdet: 'es-DÉT',
  ci: 'si-ÁI',
  k6: 'kei-SÍKS',
  promptfoo: 'PRÓMPT-fu',
  mcp: 'em-si-PÍI',
  rag: 'rag',
  json: 'DJÉI-son',
  jsonl: 'DJÉI-son-EL',
  yaml: 'IÁ-mol',
  owasp: 'OU-wasp',
  github: 'GUÍT-hab',
  ollama: 'ou-LÁ-ma',
  genai: 'djen-ei-ÁI',
  openai: 'ou-pen-ei-ÁI',
  chatgpt: 'chat-dji-pi-TÍI',
  stryker: 'STRÁI-ker',
  junit: 'DJÉI-iu-nit',
  nodejs: 'noud-djei-ÉS',
  'node.js': 'noud-djei-ÉS',
  goodput: 'GÚD-put',
  prefilter: 'prii-FÍL-ter',
  prefiltering: 'prii-FÍL-te-ring',
  baseline: 'BÉIS-lain',
  changelog: 'CHÉINDJ-log',
  checkout: 'CHÉK-aut',
  triage: 'trii-ÁZH',
  timestamp: 'TÁIM-stamp',
  dataset: 'DÉI-ta-set',
  datasets: 'DÉI-ta-sets',
  data: 'DÉI-ta',
  evals: 'i-VÁLZ',
  eval: 'i-VÁL',
  url: 'iu-ar-ÉL',
  urls: 'iu-ar-ÉLZ',
  id: 'ai-DÍI',
  ids: 'ai-DÍIZ',
  pii: 'pi-ai-ÁI',
  llm: 'el-el-ÉM',
  llms: 'el-el-ÉMZ',
  sso: 'es-es-ÓU',
  ui: 'iu-ÁI',
  api: 'ei-pi-ÁI',
  apis: 'ei-pi-ÁIZ',
  'agents.md': 'ÉI-djents-em-dii',
  'claude.md': 'klod-em-dii',
  'gastongenaud.com': 'gas-TÓN-dje-nó-dat-kam',
  orders: 'ÓR-derz',
  either: 'ÍI-dher',
  ok: 'ou-KÉI',
  readme: 'RÍID-mi',
  tokens: 'TÓU-kenz',
  token: 'TÓU-ken',
  linter: 'LÍN-ter',
  playwright: 'PLÉI-rait',
  argentina: 'ar-djen-TÍI-na',
  lima: 'LÍI-ma',
  aires: 'ÁI-res',
  buenos: 'BUÉI-nos',
  status: 'STÁ-tas',
  minute: 'MÍ-nit',
  minutes: 'MÍ-nits',
  route: 'raut',
  closest: 'KLÓU-sest',
  closer: 'KLÓU-ser',
  use: 'iuuz',
  used: 'iuuzd',
  recipe: 'RÉ-si-pi',
  authorized: 'Ó-tha-raizd',
  evaluator: 'i-VÁL-iu-ei-ter',
  classifier: 'KLÁ-si-fai-er',
  shortlist: 'SHÓRT-list',
  timings: 'TÁI-mings',
  refactor: 'ri-FÁK-ter',
  refactoring: 'ri-FÁK-te-ring',
  unreviewed: 'an-ri-VIÚUD',
  selectors: 'si-LÉK-terz',
  delegable: 'DÉ-le-ga-bol',
  flatters: 'FLÁ-terz',
  retries: 'ri-TRÁIZ',
  regex: 'RÉ-djeks',
  reproducible: 'ri-pro-DÚU-si-bol',
  reproducibly: 'ri-pro-DÚU-si-bli',
  reproducibility: 'ri-pro-du-si-BÍ-li-ti',
  nvmrc: 'en-vi-em-ar-SÍI',
  config: 'KÁN-fig',
  configs: 'KÁN-figz',
  versioned: 'VÉR-zhond',
  versioning: 'VÉR-zho-ning',
  lockfile: 'LÁK-fail',
  env: 'env',
  gitignore: 'guit-ig-NÓR',
  concurrency: 'kon-KÉ-ren-si',
  subdomain: 'SÁB-dou-mein',
  subdomains: 'SÁB-dou-meinz',
  emoji: 'i-MÓU-dji',
  emojis: 'i-MÓU-djiz',
  zod: 'zad',
  anonymization: 'a-na-ni-mi-ZÉI-shon',
  pytest: 'PÁI-test',
  deepeval: 'diip-i-VÁL',
  onboarding: 'ÁN-bor-ding',
  optionally: 'ÁP-sho-na-li',
  defaulttest: 'di-FÓLT-test',
  misclassified: 'mis-KLÁ-si-faid',
  scoped: 'skoupt',
  getbyrole: 'guet-bai-RÓUL',
  reuses: 'ri-IÚU-ziz',
  browses: 'BRÁU-ziz',
  textbox: 'TÉKST-baks',
  checkbox: 'CHÉK-baks',
  opencode: 'ÓU-pen-koud',
  init: 'i-NÍT',
  initialization: 'i-ni-sha-li-ZÉI-shon',
  npx: 'en-pi-ÉKS',
  executable: 'ek-se-KIÚU-ta-bol',
  vitest: 'VÁI-test',
  validations: 'va-li-DÉI-shonz',
  ownerless: 'ÓU-ner-les',
  auditable: 'Ó-di-ta-bol',
  overbuild: 'ou-ver-BÍLD',
  hardcoding: 'HÁRD-kou-ding',
  deterministically: 'di-ter-mi-NÍS-ti-kli',
  recalibrate: 'ri-KÁ-li-breit',
  recalibrating: 'ri-KÁ-li-brei-ting',
  uncalibrated: 'an-KÁ-li-brei-tid',
  rubrics: 'RÚU-briks',
  recompute: 'ri-kom-PIÚUT',
  recomputed: 'ri-kom-PIÚU-tid',
  typos: 'TÁI-pouz',
  iterate: 'Í-te-reit',
  iterating: 'Í-te-rei-ting',
  trigram: 'TRÁI-gram',
  embeddings: 'em-BÉ-dings',
  chunking: 'CHÁN-king',
  agentic: 'ei-DJÉN-tik',
  testable: 'TÉS-ta-bol',
  untrusted: 'an-TRÁS-tid',
  rephrased: 'ri-FRÉIZD',
  redteam: 'RÉD-tiim',
  chatbot: 'CHÁT-bat',
  allowlist: 'a-LÁU-list',
  exfiltrate: 'ÉKS-fil-treit',
  p95: 'pi-nain-ti-FÁIV',
  p99: 'pi-nain-ti-NÁIN',
  '5xx': 'faiv-eks-ÉKS',
  '5xxs': 'faiv-eks-ÉK-siz',
  '429s': 'for-tuu-NÁINZ',
  x5: 'taimz-FÁIV',
  timeouts: 'TÁIM-auts',
  plateaus: 'pla-TÓUZ',
  openapi: 'ou-pen-ei-pi-ÁI',
  frontend: 'FRÁNT-end',
  unpinned: 'an-PÍND',
  archiving: 'ÁR-kai-ving',
  observability: 'ob-zer-va-BÍ-li-ti',
  langfuse: 'LÁNG-fiuuz',
  opentelemetry: 'ou-pen-te-LÉ-me-tri',
  metadata: 'MÉ-ta-dei-ta',
  instrumenting: 'ÍN-stru-men-ting',
  repeatably: 'ri-PÍI-ta-bli',
  one: 'wan',
  'twenty-one': 'twen-ti-WÁN',
  cause: 'koz',
  causes: 'KÓ-ziz',
  caused: 'kozd',
  simulate: 'SÍ-miu-leit',
  estimate: 'ÉS-ti-meit',
  thirty: 'THÉR-ti',
  clarifies: 'KLÁ-ri-faiz',
  clarity: 'KLÁ-ri-ti',
  worries: 'WÁ-riz',
  new: 'niuu',
  behavior: 'bi-HÉI-vior',
  impact: 'ÍM-pakt',
  perfect: 'PÉR-fekt',
  review: 'ri-VIÚU',
  reviews: 'ri-VIÚUZ',
  reproduce: 'ri-pro-DÚUS',
  require: 'ri-KWÁI-er',
  failure: 'FÉIL-ier',
  slowest: 'SLÓU-est',
  english: 'ÍN-glish',
  hundred: 'HÁN-dred',
  records: 'ri-KÓRDZ',
  regression: 'ri-GRÉ-shon',
  regressions: 'ri-GRÉ-shonz',
  select: 'si-LÉKT',
  specific: 'spe-SÍ-fik',
  accuracy: 'Á-kiu-ra-si',
  target: 'TÁR-guet',
  targets: 'TÁR-guets',
  identifier: 'ai-DÉN-ti-fai-er',
  verifying: 'VÉ-ri-fai-ing',
};
const letters = {
  a: 'ei',
  b: 'bi',
  c: 'si',
  d: 'di',
  e: 'i',
  f: 'ef',
  g: 'dji',
  h: 'eich',
  i: 'ai',
  j: 'djei',
  k: 'kei',
  l: 'el',
  m: 'em',
  n: 'en',
  o: 'ou',
  p: 'pi',
  q: 'kiu',
  r: 'ar',
  s: 'es',
  t: 'ti',
  u: 'iu',
  v: 'vi',
  w: 'DÁ-bol-iu',
  x: 'eks',
  y: 'wai',
  z: 'zi',
};
const ones =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' '
  );
const tens = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(
  ' '
);
const number = (n) =>
  n < 20
    ? ones[n]
    : n < 100
    ? tens[(n / 10) | 0] + (n % 10 ? ' ' + ones[n % 10] : '')
    : n < 1000
    ? ones[(n / 100) | 0] + ' hundred' + (n % 100 ? ' ' + number(n % 100) : '')
    : n >= 2000 && n < 2100 && n % 100
    ? 'twenty ' + number(n % 100)
    : number((n / 1000) | 0) +
      ' thousand' +
      (n % 1000 ? ' ' + number(n % 1000) : '');

export async function phonetics(cmuDir) {
  const { dictionary } = await import(path.resolve(cmuDir, 'index.js'));
  const missing = new Map();

  const respell = (word, phones) => {
    // "er" before a vowel hands its r to the next syllable: a-RÁIV, DÍ-fe-rent.
    const p = phones
      .replace(/^(\S+ )?ER0 (?=[AEIOU])/, '$1AH0 R ')
      .replace(/ER(\d) (?=[AEIOU])/g, 'EH$1 R ')
      .split(' ');
    // Some entries carry two primary stresses: keep the last one.
    const main = p.findLastIndex((x) => x.endsWith('1'));
    p.forEach((x, i) => {
      if (i !== main && x.endsWith('1')) p[i] = x.replace('1', '2');
    });
    // When the spelling has one vowel group per syllable, it colours the weak vowels.
    let groups = word.replace(/'s$|n't$/, '').match(/[aeiouy]+/g) ?? [];
    const at = p.map((x, i) => (/\d/.test(x) ? i : -1)).filter((i) => i >= 0);
    if (groups.length === at.length + 1 && /e[sd]?$/.test(word))
      groups = groups.slice(0, -1);
    if (groups.length !== at.length) groups = [];
    const cuts = [0];
    for (let s = 1; s < at.length; s++) {
      let cut = at[s];
      for (let k = at[s] - 1; k > at[s - 1]; k--) {
        const cluster = p.slice(k, at[s]).join(' ');
        if (
          p[k] === 'NG' ||
          !(k === at[s] - 1 || (onsets.has(cluster) && p[k] !== 'S'))
        )
          break;
        cut = k;
      }
      cuts.push(cut);
    }
    const syllables = cuts.map((from, s) => {
      const part = p.slice(from, cuts[s + 1] ?? p.length);
      let stress = false;
      let out = '';
      part.forEach((x, i) => {
        const base = x.replace(/\d/, '');
        if (V[base]) {
          let v = V[base];
          const next = part[i + 1];
          if (x === 'AH0') {
            if (next === 'L') v = 'o';
            else if (
              next === 'N' &&
              /[ei]o?n(s|ed|ing|al)?$|on(s|ed)?$/.test(word) &&
              s === cuts.length - 1
            )
              v = /on(s|ed)?$/.test(word) ? 'o' : 'e';
            else if (next === 'N' && /en(t|ts|ce|ces|tly|cy)?$/.test(word))
              v = 'e';
          }
          if (x === 'IY0' || x === 'IY2') v = 'i';
          if (x === 'AH0' && v === 'a') {
            const last = s === cuts.length - 1;
            if (part[i - 1] === 'Y') v = 'u';
            else if (
              next === 'JH' ||
              (last && next === 'D' && /ed$/.test(word)) ||
              (last && next === 'Z' && /es$/.test(word))
            )
              v = 'i';
            else if (/n't$|ent's$/.test(word) && last) v = 'e';
            else if (/^[iy]/.test(groups[s] ?? '') && !/^io/.test(groups[s]))
              v = 'i';
            else if (/^e/.test(groups[s] ?? '') && s > 0) v = 'e';
          }
          if (x.endsWith('1') && at.length > 1) stress = true;
          out += v;
        } else {
          const next = part[i + 1] ?? '';
          out +=
            base === 'G' && /^(E|I)/.test(next)
              ? 'gu'
              : base === 'NG' && /^[KG]$/.test(next || p[cuts[s + 1]] || '')
              ? 'n'
              : C[base];
        }
      });
      if (stress) {
        out = out.toUpperCase();
        out = out.replace(
          /^(GU(?=[EI]))?([^AEIOU]*(?:I(?=[AEOU]))?)([AEIOU])/,
          (_, g = '', c, v) => g + c + accent[v.toLowerCase()]
        );
      }
      return out;
    });
    return syllables.join('-');
  };

  const one = (key) => {
    if (fixed[key]) return fixed[key];
    const hit = dictionary[key] ?? dictionary[key.replace(/'s$|s'$/, '')];
    if (hit) return respell(key, hit) + (dictionary[key] ? '' : 's');
    return null;
  };

  // Respelling of one written word, in the context of its sentence.
  const say = (raw, i, words) => {
    const clean = (w = '') =>
      w.replace(/[’‘]/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, '');
    const word = clean(raw);
    const key = word.toLowerCase();
    const next = clean(words[i + 1]).toLowerCase();
    const prev = clean(words[i - 1]).toLowerCase();
    if (!key) return '';
    if (key === 'the')
      return /^[aeio]/.test(next) && !/^(one|once|uni|use|eu)/.test(next)
        ? 'dhi'
        : 'dha';
    if (key === 'used' && next === 'to') return 'iuust';
    if (key === 'record')
      return /^(each|every|a|the|that|per)$/.test(prev) ? 'RÉ-kerd' : 'ri-KÓRD';
    if (key === 'separate')
      return /^(a|five|two|three|in|their)$/.test(prev)
        ? 'SÉ-pret'
        : 'SÉ-pa-reit';
    if (key === 'content') return 'KÁN-tent';
    if (weak[key] && word !== 'IT') return weak[key];
    const direct = one(key);
    if (direct) return direct;
    const percent = key.match(/^([\d,]+)%$/);
    if (percent)
      return [...number(+percent[1].replace(/,/g, '')).split(' '), 'percent']
        .map(one)
        .join('_');
    if (/^\d[\d,]*$/.test(key) && +key.replace(/,/g, '') < 1e6)
      return number(+key.replace(/,/g, '')).split(' ').map(one).join('_');
    if (/^\d+\.\d+$/.test(key))
      return [
        ...number(+key.split('.')[0]).split(' '),
        'point',
        ...key
          .split('.')[1]
          .split('')
          .map((d) => ones[d]),
      ]
        .map(one)
        .join('_');
    const parts = key.split(/[-/_.–—+&:=()]+/).filter(Boolean);
    if (parts.length > 1)
      return parts
        .map(
          (x) =>
            weak[x] ??
            one(x) ??
            (/^\d+$/.test(x) ? number(+x).split(' ').map(one).join('_') : x)
        )
        .join('_');
    if (/^[A-Z]{2,5}s?$/.test(word))
      return (
        key
          .replace(/s$/, word.endsWith('s') ? '' : 's')
          .split('')
          .map((l) => letters[l])
          .join('-') + (word.endsWith('s') ? 's' : '')
      );
    missing.set(word, (missing.get(word) ?? 0) + 1);
    return key.replace(/['"“”]/g, '');
  };
  return { say, missing, weak };
}
