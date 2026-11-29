import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { summarizeReport } from './check-playwright-report.mjs';

assert.equal(process.argv[2], '1', 'Playwright must report the controlled failure');
assert.equal(process.argv[3], '1', 'report gate must reject the failure and flake');
const result = summarizeReport(
  JSON.parse(readFileSync('test-results/ci-diagnostic/results.json', 'utf8')),
);
assert.deepEqual(result.counts, { expected: 1, unexpected: 1, flaky: 1, skipped: 0 });
const files = readdirSync('test-results/ci-diagnostic', { recursive: true });
assert(
  files.some((file) => file.endsWith('trace.zip')),
  'trace artifact missing',
);
assert(
  files.some((file) => file.endsWith('.png')),
  'failure screenshot missing',
);
assert(
  readFileSync('playwright-report/ci-diagnostic/index.html', 'utf8').length > 1000,
  'HTML report missing',
);
const summary = readFileSync(process.env.GITHUB_STEP_SUMMARY, 'utf8');
assert.match(summary, /unexpected: 1; flaky: 1/);
console.log(
  'Controlled failure, retry/flake, job summary, HTML report, screenshot and trace verified.',
);
