import { expect, test } from '@playwright/test';
import fs from 'node:fs';

test('PDF title remains readable on white paper in every editor appearance', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/beispiele');
  await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
  for (const theme of ['light', 'dark', 'contrast']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PDF', exact: true }).click();
    const download = await downloadPromise;
    const bytes = fs.readFileSync((await download.path())!);
    const text = bytes.toString('latin1');
    const match = /\/Subtype \/Image[\s\S]*?\/Length (\d+)[^>]*>>\s*stream\r?\n/.exec(text)!;
    expect(match).not.toBeNull();
    const start = match.index + match[0].length;
    const jpeg = bytes.subarray(start, start + Number(match[1])).toString('base64');
    const titleInk = await page.evaluate(async (encoded) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${encoded}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      // Title area, above the separator and scene cards: check the actual PDF pixels.
      const pixels = context.getImageData(100, 110, 1000, 75).data;
      let ink = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        if (pixels[index] < 100 && pixels[index + 1] < 100 && pixels[index + 2] < 100) ink++;
      }
      return ink;
    }, jpeg);
    expect(titleInk, `${theme}: dark title pixels on white paper`).toBeGreaterThan(500);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  }
});
