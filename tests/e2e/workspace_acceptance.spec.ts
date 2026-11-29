import { expect, test } from '@playwright/test';
import { strToU8, unzipSync, zipSync } from 'fflate';
import fs from 'node:fs';

function fixture(productType: string, count: number) {
  return {
    version: '1.7',
    metaData: {
      id: 'workspace-acceptance',
      projectName: `Workspace ${productType} ${count}`,
      topic: 'Ein gemeinsamer Schultag',
      subject: 'Medienbildung',
      groupMembers: ['Projektgruppe'],
      productType,
      complexity: 'simple',
      date: '2026-11-29',
    },
    prePlanning: {
      logline: 'Die Gruppe plant einen Beitrag über ihren Schultag.',
      objective: '',
      roles: '',
      resources: '',
    },
    fieldDefinitions: [],
    scenes: Array.from({ length: count }, (_, index) => ({
      id: `scene-${index}`,
      orderIndex: index,
      imageFileName: null,
      title: `Abschnitt ${index + 1}`,
      action: `Die Gruppe beginnt Abschnitt ${index + 1}.`,
      text: 'Gemeinsam planen wir unseren Beitrag.',
      audio: { soundEffects: '' },
      location: '',
      materials: [],
    })),
  };
}

for (const productType of ['shortFilm', 'podcast', 'roleplay']) {
  test(`review artifacts for ${productType} on desktop and mobile`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Visual review artifacts are captured once.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
      name: 'review.storyboard',
      mimeType: 'application/zip',
      buffer: Buffer.from(
        zipSync({ 'data.json': strToU8(JSON.stringify(fixture(productType, 3))) }),
      ),
    });
    await expect(page).toHaveURL(/\/editor$/);
    await page.getByRole('button', { name: 'Nebeneinander', exact: true }).click();
    await page.getByRole('button', { name: 'Meldung schließen', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Vorschau', exact: true })).toContainText(
      'Abschnitt 3',
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath(`${productType}-desktop.png`),
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath(`${productType}-mobile-editor.png`),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Vorschau', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Vorschau', exact: true })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath(`${productType}-mobile-preview.png`),
      fullPage: true,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}

for (const count of [50, 200]) {
  test(`large project remains editable and exportable with ${count} scenes`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'chromium',
      'Performance observations run once, without machine-dependent thresholds.',
    );
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    const started = Date.now();
    await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
      name: 'large.storyboard',
      mimeType: 'application/zip',
      buffer: Buffer.from(
        zipSync({ 'data.json': strToU8(JSON.stringify(fixture('podcast', count))) }),
      ),
    });
    await expect(page).toHaveURL(/\/editor$/);
    const action = page.getByLabel('Thema / Inhalt').first();
    await expect(action).toBeVisible();
    const renderMs = Date.now() - started;
    await page.getByRole('button', { name: 'Nebeneinander', exact: true }).click();
    const edited = Date.now();
    await action.fill('Geprüfte Änderung im großen Projekt.');
    await expect(page.getByRole('region', { name: 'Vorschau', exact: true })).toContainText(
      'Geprüfte Änderung im großen Projekt.',
    );
    const editAndPreviewMs = Date.now() - edited;
    await page.getByRole('button', { name: 'Datei', exact: true }).click();
    const exported = Date.now();
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Speichern', exact: true }).click();
    const download = await pending;
    const archive = unzipSync(fs.readFileSync((await download.path())!));
    const restored = JSON.parse(Buffer.from(archive['data.json']).toString('utf8'));
    expect(restored.scenes).toHaveLength(count);
    expect(restored.scenes[0].action).toBe('Geprüfte Änderung im großen Projekt.');
    fs.writeFileSync(
      testInfo.outputPath('performance-observation.json'),
      JSON.stringify({
        scenes: count,
        renderMs,
        editAndPreviewMs,
        projectExportMs: Date.now() - exported,
      }),
    );
    await testInfo.attach('performance-observation.json', {
      body: JSON.stringify({
        scenes: count,
        renderMs,
        editAndPreviewMs,
        projectExportMs: Date.now() - exported,
      }),
      contentType: 'application/json',
    });
  });
}
