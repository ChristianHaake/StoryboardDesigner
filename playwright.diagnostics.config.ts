import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/ci-diagnostics',
  retries: 1,
  workers: 1,
  reporter: [
    ['line'],
    ['html', { outputFolder: 'playwright-report/ci-diagnostic', open: 'never' }],
    ['json', { outputFile: 'test-results/ci-diagnostic/results.json' }],
  ],
  outputDir: 'test-results/ci-diagnostic',
  use: { ...devices['Desktop Chrome'], trace: 'on', screenshot: 'only-on-failure' },
});
