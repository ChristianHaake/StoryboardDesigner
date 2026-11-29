import { expect, test } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';
import fs from 'node:fs';

test('exports thirty illustrated scenes within the download budget without navigation', async ({
  page,
  browserName,
}) => {
  test.setTimeout(60_000);
  const scenes = Array.from({ length: 30 }, (_, index) => ({
    id: `pdf-large-${index}`,
    orderIndex: index,
    imageFileName: 'images/example.png',
    title: `Scene ${index + 1}`,
    action: 'Die Gruppe plant die Aufnahme im Schulgarten.',
    text: 'Gemeinsam legen wir den nächsten Schritt fest.',
    audio: { soundEffects: '' },
    location: '',
    materials: [],
  }));
  const project = {
    version: '1.7',
    metaData: {
      id: 'pdf-large',
      projectName: 'Thirty illustrated scenes',
      topic: '',
      subject: '',
      groupMembers: [],
      productType: 'shortFilm',
      complexity: 'simple',
      date: '',
    },
    prePlanning: { logline: '', objective: '', roles: '', resources: '' },
    scenes,
  };
  await page.goto('/');
  await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
    name: 'large.storyboard',
    mimeType: 'application/zip',
    buffer: Buffer.from(
      zipSync({
        'data.json': strToU8(JSON.stringify(project)),
        'images/example.png': fs.readFileSync(
          new URL('../../src/assets/examples/garden-1.png', import.meta.url),
        ),
      }),
    ),
  });
  await expect(page.locator('article[id^="scene-"]')).toHaveCount(30);
  const before = { url: page.url(), history: await page.evaluate(() => history.length) };
  const pdfButton = page.getByRole('button', { name: 'PDF', exact: true });
  const started = Date.now();
  const downloadPromise = page.waitForEvent('download', { timeout: 30_000 });
  await pdfButton.click();
  const download = await downloadPromise;
  expect(Date.now() - started).toBeLessThan(30_000);
  // Linux WebKit's download backend replaces spaces with underscores.
  const expectedName =
    browserName === 'webkit' && process.platform === 'linux'
      ? 'Thirty_illustrated_scenes.pdf'
      : 'Thirty illustrated scenes.pdf';
  expect(download.suggestedFilename()).toBe(expectedName);
  const path = await download.path();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(30_000);
  await expect(pdfButton).toBeEnabled();
  expect(page.url()).toBe(before.url);
  expect(await page.evaluate(() => history.length)).toBe(before.history);
});
