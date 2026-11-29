import { expect, test } from '@playwright/test';

const cases = [
  {
    medium: 'video',
    action: 'Handlung / Bildbeschreibung',
    text: 'Sprechtext / Voiceover',
    image: true,
    required: true,
  },
  {
    medium: 'image',
    action: 'Handlung / Bildbeschreibung',
    text: 'Sprechblase / Dialogtext',
    image: true,
    required: true,
  },
  {
    medium: 'audio',
    action: 'Thema / Inhalt',
    text: 'Sprechertext / Notizen',
    image: false,
    required: false,
  },
  {
    medium: 'stage',
    action: 'Bühnenhandlung',
    text: 'Sprechtext / Dialog',
    image: true,
    required: false,
  },
] as const;

for (const { medium, action, text, image, required } of cases) {
  test(`custom ${medium} uses the correct fields and review requirements`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Eigene Idee/ }).click();
    await page.getByLabel('Projektname *').fill(`Medium ${medium}`);
    await expect(page.getByRole('button', { name: 'Zum Editor' })).toBeDisabled();
    await page.getByLabel('Medium (Pflichtfeld)').selectOption(medium);
    await page.getByRole('button', { name: 'Zum Editor' }).click();
    await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();
    const scene = page.locator('article[id^="scene-"]').first();
    await expect(scene.locator('input[type="file"]')).toHaveCount(image ? 1 : 0);
    await page.getByLabel(action, { exact: true }).fill('Mina betritt den Garten.');
    await page.getByLabel(text, { exact: true }).fill('Die Pflanze braucht Wasser.');
    await page.getByRole('button', { name: 'Prüfen & Abschließen' }).click();
    await expect(
      page.getByRole('button', { name: `Nur unvollständige Szenen (${required ? 1 : 0})` }),
    ).toBeVisible();
    await expect(page.getByText('Bild fehlt', { exact: true })).toHaveCount(required ? 1 : 0);
  });
}
