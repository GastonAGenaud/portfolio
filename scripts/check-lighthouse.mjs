import { readFileSync } from 'node:fs';
const { categories } = JSON.parse(readFileSync('lighthouse.json', 'utf8'));
for (const [name, min] of Object.entries({
  accessibility: 90,
  performance: 65,
  seo: 90,
})) {
  const score = categories[name].score * 100;
  console.log(name, score);
  if (!Number.isFinite(score) || score < min) process.exitCode = 1;
}
