import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeReport } from './check-playwright-report.mjs';

function report(status) {
  return {
    suites: [
      { suites: [{ specs: [{ title: 'fixture', tests: [{ status, projectName: 'chromium' }] }] }] },
    ],
  };
}

test('passing nested report succeeds', () => {
  const result = summarizeReport(report('expected'));
  assert.equal(result.failed, false);
  assert.equal(result.counts.expected, 1);
});
for (const status of ['flaky', 'unexpected']) {
  test(`${status} nested test fails and is identified`, () => {
    const result = summarizeReport(report(status));
    assert.equal(result.failed, true);
    assert.equal(result.counts[status], 1);
    assert.deepEqual(result.failures, [`${status}: fixture (chromium)`]);
    assert.match(result.summary, new RegExp(`${status}: 1`));
  });
}
test('runner errors fail even when all tests pass', () => {
  assert.equal(
    summarizeReport({ ...report('expected'), errors: [{ message: 'setup failed' }] }).failed,
    true,
  );
});
test('missing or empty report cannot produce a green check', () => {
  assert.throws(() => summarizeReport({}), /suites missing/);
  assert.equal(summarizeReport({ suites: [] }).failed, true);
});
test('unknown status is rejected', () => {
  assert.throws(() => summarizeReport(report('unknown')), /Unknown test status/);
});
