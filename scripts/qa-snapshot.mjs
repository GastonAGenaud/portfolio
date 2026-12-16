import { readFileSync, writeFileSync } from 'node:fs';
const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (
  report.errors.length ||
  report.stats.unexpected ||
  report.stats.flaky ||
  !report.stats.expected
)
  throw Error('Expected a complete, green run');
const groups = new Map();
function visit(suite) {
  for (const spec of suite.specs || [])
    for (const test of spec.tests) {
      const project = test.projectName;
      if (!groups.has(project))
        groups.set(project, {
          project,
          date: report.stats.startTime.slice(0, 10),
          passed: 0,
          failed: 0,
          skipped: 0,
        });
      const row = groups.get(project);
      row[
        test.status === 'expected'
          ? 'passed'
          : test.status === 'skipped'
          ? 'skipped'
          : 'failed'
      ]++;
    }
  for (const child of suite.suites || []) visit(child);
}
visit(report);
if (!groups.get('chromium')?.passed || !groups.get('mobile-chrome')?.passed)
  throw Error('Both browsers required');
writeFileSync(
  'src/lib/content/qa-results.json',
  JSON.stringify([...groups.values()], null, 2) + '\n'
);
