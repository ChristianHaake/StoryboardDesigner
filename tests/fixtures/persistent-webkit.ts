import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test as base, expect } from '@playwright/test';

/**
 * Blob-backed IndexedDB needs an isolated persistent WebKit profile in this
 * test environment. Keep the real storage assertions; never share profiles.
 * Other browsers retain Playwright's normal context and artifact lifecycle.
 */
export const test = base.extend({
  // Playwright instruments launchPersistentContext too. Let its artifact
  // recorder own start/stop, otherwise close() tries to stop tracing twice.
  trace: 'retain-on-failure',
  context: async (
    {
      context,
      browserName,
      playwright,
      baseURL,
      viewport,
      locale,
      acceptDownloads,
      deviceScaleFactor,
      isMobile,
      hasTouch,
      userAgent,
      headless,
    },
    provide,
    testInfo,
  ) => {
    if (browserName !== 'webkit') {
      await provide(context);
      return;
    }
    const profile = await mkdtemp(join(tmpdir(), 'storyboard-webkit-'));
    const persistent = await playwright.webkit
      .launchPersistentContext(profile, {
        baseURL,
        viewport,
        locale,
        acceptDownloads,
        deviceScaleFactor,
        isMobile,
        hasTouch,
        userAgent,
        headless,
      })
      .catch(async (error: unknown) => {
        await rm(profile, { recursive: true, force: true });
        throw error;
      });
    try {
      await provide(persistent);
    } finally {
      try {
        if (testInfo.status !== testInfo.expectedStatus) {
          // Persistent launch may create an initial blank tab; capture the test's
          // newest live page rather than that startup tab.
          const page = persistent
            .pages()
            .reverse()
            .find((candidate) => !candidate.isClosed());
          if (page) {
            const screenshot = testInfo.outputPath('persistent-webkit-failure.png');
            await page.screenshot({ path: screenshot }).then(() =>
              testInfo.attach('persistent-webkit-screenshot', {
                path: screenshot,
                contentType: 'image/png',
              }),
            );
          }
        }
      } finally {
        try {
          await persistent.close();
        } finally {
          await rm(profile, { recursive: true, force: true });
        }
      }
    }
  },
});

export { expect };
