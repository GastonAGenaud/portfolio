export type Answer = { text: string; href?: string };
export type Topic = Answer & { examples: string };
const stop = new Set(
  'que de del los las con una por sus tiene sobre sabes como cual para quien en gaston genaud mas hay donde what how his her does has where about the is you your can tell work and for'.split(
    ' '
  )
);
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !stop.has(w));

// TF-IDF nearest-neighbour classifier. Only returns text from a public source.
export function train(topics: Topic[]) {
  const docs = topics.map((t) => new Set(words(t.examples)));
  const frequency = new Map<string, number>();
  for (const doc of docs)
    for (const w of Array.from(doc))
      frequency.set(w, (frequency.get(w) || 0) + 1);
  const weight = (w: string) =>
    Math.log((1 + docs.length) / (1 + (frequency.get(w) || 0))) + 1;
  const norm = (doc: Set<string>) =>
    Math.sqrt(Array.from(doc).reduce((s, w) => s + weight(w) ** 2, 0));
  const lengths = docs.map(norm);
  return (input: string): Answer | undefined => {
    const query = new Set(words(input));
    const length = norm(query);
    let score = 0.12,
      best: Topic | undefined;
    docs.forEach((doc, i) => {
      let dot = 0;
      for (const word of Array.from(query))
        if (doc.has(word)) dot += weight(word) ** 2;
      const similarity = dot / (length * lengths[i] || 1);
      if (similarity > score) {
        score = similarity;
        best = topics[i];
      }
    });
    return best;
  };
}
