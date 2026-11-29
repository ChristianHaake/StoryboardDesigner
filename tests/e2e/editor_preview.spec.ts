import { expect, test } from '@playwright/test';

test('live preview preserves edits and paper layout across desktop and mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: /Kurzfilm/ }).click();
  await page.locator('#projectName').fill('Dokumentvorschau');
  await page.getByRole('button', { name: /Zum Editor/ }).click();
  await page.getByRole('button', { name: '+ Szene hinzufügen', exact: true }).click();
  const action = page.getByLabel('Handlung / Bildbeschreibung').first();
  await action.fill('Die Klasse plant den ersten Drehtag.');
  await page.getByRole('button', { name: 'Nebeneinander', exact: true }).click();
  const preview = page.getByRole('region', { name: 'Vorschau', exact: true });
  await expect(preview).toBeVisible();
  await expect(preview).toContainText('Die Klasse plant den ersten Drehtag.');
  await action.fill('Alle Szenen bleiben beim Ansichtswechsel erhalten.');
  await expect(preview).toContainText('Alle Szenen bleiben beim Ansichtswechsel erhalten.');
  await preview.getByRole('button', { name: 'Seitenlayout', exact: true }).click();
  await expect
    .poll(() => action.evaluate((element) => element.scrollHeight <= element.clientHeight))
    .toBe(true);
  const desktopPaper = await preview
    .locator('.live-document-preview__paper > section')
    .evaluate((element) => ({
      width: getComputedStyle(element).width,
      columns: getComputedStyle(element.querySelector('.document-scene-fields')!)
        .gridTemplateColumns,
    }));
  await page.evaluate(() => document.documentElement.setAttribute('data-font', 'xlarge'));
  await expect(page.getByRole('button', { name: 'Nebeneinander', exact: true })).toHaveCount(0);
  await expect(action).toBeVisible();
  await page.evaluate(() => document.documentElement.removeAttribute('data-font'));
  await expect(page.getByRole('button', { name: 'Nebeneinander', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: 'Nebeneinander', exact: true })).toHaveCount(0);
  await expect(action).toBeVisible();
  const switchButton = page.getByRole('button', { name: 'Vorschau', exact: true });
  await switchButton.focus();
  await switchButton.press('Enter');
  await expect(switchButton).toBeFocused();
  await expect(action).toBeHidden();
  await expect(preview).toBeVisible();
  const readableText = preview.locator('dd').filter({ hasText: 'Alle Szenen bleiben' });
  await expect(readableText).toBeVisible();
  expect(
    await readableText.evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
  ).toBeGreaterThanOrEqual(14);
  await expect(preview.locator('.live-document-preview__paper')).toHaveCSS('transform', 'none');
  await preview.getByRole('button', { name: 'Seitenlayout', exact: true }).click();
  const mobilePaper = await preview
    .locator('.live-document-preview__paper > section')
    .evaluate((element) => ({
      width: getComputedStyle(element).width,
      columns: getComputedStyle(element.querySelector('.document-scene-fields')!)
        .gridTemplateColumns,
    }));
  expect(mobilePaper).toEqual(desktopPaper);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.locator('#storyboard-document')).toHaveCount(0);
  await page.getByRole('button', { name: 'Bearbeiten', exact: true }).click();
  await expect(action).toHaveValue('Alle Szenen bleiben beim Ansichtswechsel erhalten.');
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible();
  await page.reload();
  await expect(action).toHaveValue('Alle Szenen bleiben beim Ansichtswechsel erhalten.');
});
