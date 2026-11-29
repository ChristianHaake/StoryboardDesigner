import { test, expect } from '@playwright/test';
import fs from 'node:fs';

test('PDF retains landscape scale and content after switching between mobile and desktop', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  await page.route('**/', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': "default-src 'self'; base-uri 'none'; connect-src 'none'; font-src 'self'; form-action 'none'; frame-ancestors 'none'; img-src 'self' blob: data:; manifest-src 'self'; object-src 'none'; script-src 'self' 'sha256-LBWYrNwv/hc+BhpTjFrE3XfIqlRzC+smaWXlTOiLa6s='; style-src 'self' 'unsafe-inline'" } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('button', { hasText: 'Kurzfilm' }).click();
  await page.locator('#projectName').fill('PDF viewport regression');
  await page.locator('button', { hasText: 'Zum Editor' }).click();
  await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
  await page.locator('#logline').fill('Unveränderte Vorplanung');
  await page.locator('details summary').first().click();
  await expect(page.locator('details').first()).not.toHaveAttribute('open', '');
  const action = page.getByLabel('Handlung / Bildbeschreibung').first();
  await action.fill('Derselbe Inhalt in beiden Bildschirmgrößen. '.repeat(8));
  await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
  await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
  const dataUrls = await page.evaluate(() => ['#e6194b', '#3cb44b', '#4363d8'].map((color) => {
    const canvas = document.createElement('canvas'); canvas.width = 1536; canvas.height = 2048;
    const context = canvas.getContext('2d')!; context.fillStyle = color; context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }));
  const imageInputs = page.locator('input[accept="image/png,image/jpeg"]');
  for (let index = 0; index < 3; index += 1) {
    await imageInputs.nth(index).setInputFiles({
      name: `bild-${index}.png`, mimeType: 'image/png', buffer: Buffer.from(dataUrls[index].split(',')[1], 'base64'),
    });
  }
  await expect(page.locator('article img')).toHaveCount(3);
  async function downloadPdf(name: string) {
    const download = page.waitForEvent('download', { timeout: 30_000 });
    if (name === 'mobile') {
      await page.getByRole('button', { name: 'Export', exact: true }).click();
      await page.locator('.project-action-bar__export-menu').getByRole('button', { name: 'PDF' }).click();
    } else {
      await page.locator('.project-action-bar__export-desktop').getByRole('button', { name: 'PDF' }).click();
    }
    const file = await download;
    const bytes = fs.readFileSync((await file.path())!);
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    fs.writeFileSync(testInfo.outputPath(`${name}.pdf`), bytes);
    const text = bytes.toString('latin1');
    expect(text).toMatch(/\/MediaBox \[0 0 841\.8\d+ 595\.2\d+\]/);
    const widths = [...text.matchAll(/\/Width (\d+)/g)].map((match) => +match[1]);
    expect(widths).toContain(2244);
    expect(bytes.length).toBeGreaterThan(10_000);
    const images: string[] = [];
    for (const match of text.matchAll(/\/Subtype \/Image[\s\S]*?\/Length (\d+)[^>]*>>\s*stream\r?\n/g)) {
      const start = match.index! + match[0].length;
      images.push(bytes.subarray(start, start + Number(match[1])).toString('base64'));
    }
    const imageColors = await page.evaluate(async (encoded) => {
      const found = [false, false, false];
      for (const data of encoded) {
        const image = new Image(); image.src = `data:image/jpeg;base64,${data}`; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 0; i < pixels.length; i += 4) {
          found[0] ||= pixels[i] > 180 && pixels[i + 1] < 80 && pixels[i + 2] < 110;
          found[1] ||= pixels[i] < 110 && pixels[i + 1] > 140 && pixels[i + 2] < 110;
          found[2] ||= pixels[i] < 110 && pixels[i + 1] < 130 && pixels[i + 2] > 150;
        }
      }
      return found;
    }, images);
    expect(imageColors).toEqual([true, true, true]);
    return { pages: (text.match(/\/Type \/Page\b/g) ?? []).length, widths };
  }
  const mobile = await downloadPdf('mobile');
  await expect(action).toHaveValue('Derselbe Inhalt in beiden Bildschirmgrößen. '.repeat(8));
  await expect(page.locator('details').first()).not.toHaveAttribute('open', '');
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await downloadPdf('desktop');
  expect(mobile).toEqual(desktop);
});
