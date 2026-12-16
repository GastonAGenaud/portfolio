import { toVeraStatus } from '@vera/playwright-reporter';
import { appendFileSync, writeFileSync } from 'node:fs';

export default class Summary {
  results = new Map();
  onTestEnd(test, result) {
    this.results.set(test.id, toVeraStatus(result.status));
  }
  onEnd() {
    const counts = { passed: 0, failed: 0, skipped: 0 };
    for (const status of this.results.values()) counts[status]++;
    writeFileSync('vera-summary.json', JSON.stringify(counts));
    if (process.env.GITHUB_OUTPUT)
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        'artifact=vera-' +
          [counts.passed, counts.failed, counts.skipped].join('-') +
          '\n'
      );
  }
}
