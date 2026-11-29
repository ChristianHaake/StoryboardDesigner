import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function summarizeReport(report) {
  if (!Array.isArray(report.suites)) throw new Error('Invalid Playwright report: suites missing');
  const counts = { expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
  const failures = [];
  function visit(suite) {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        if (!(test.status in counts)) throw new Error(`Unknown test status: ${test.status}`);
        counts[test.status]++;
        if (test.status === 'flaky' || test.status === 'unexpected') {
          failures.push(`${test.status}: ${spec.title} (${test.projectName ?? 'default'})`);
        }
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  report.suites.forEach(visit);
  const errors = report.errors?.length ?? 0;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return {
    counts,
    failures,
    failed: counts.flaky > 0 || counts.unexpected > 0 || errors > 0 || total === 0,
    summary: `Expected: ${counts.expected}; unexpected: ${counts.unexpected}; flaky: ${counts.flaky}; skipped: ${counts.skipped}; runner errors: ${errors}\n`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = summarizeReport(
      JSON.parse(readFileSync(process.argv[2] ?? 'test-results/results.json', 'utf8')),
    );
    console.log(result.summary.trim());
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, result.summary);
    for (const failure of result.failures) console.error(failure);
    if (result.failed) process.exitCode = 1;
  } catch (error) {
    const message = `Playwright report unavailable or invalid: ${error.message}\n`;
    console.error(message.trim());
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, message);
    process.exitCode = 1;
  }
}
