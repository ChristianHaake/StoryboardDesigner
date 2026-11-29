import { expect, test } from '@playwright/test';

test('review names missing fields, filters incomplete scenes and keeps export wording honest', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Audio' }).click();
  await page.getByRole('button', { name: /^Podcast/ }).click();
  await page.getByLabel('Projektname *').fill('Podcast-Test');
  await page.getByRole('button', { name: 'Zum Editor' }).click();
  await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();
  await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();
  await page.getByLabel('Thema / Inhalt').first().fill('Interview');
  await page.getByLabel('Sprechertext / Notizen').first().fill('Willkommen zu unserem Podcast.');

  await page.getByRole('button', { name: 'Prüfen & Abschließen' }).click();
  await expect(page.getByText('Handlung/Beschreibung fehlt')).toBeVisible();
  await expect(page.getByText('Text fehlt')).toBeVisible();
  await expect(page.getByRole('button', { name: /Szene \d+ bearbeiten/ })).toHaveCount(2);

  await page.getByRole('button', { name: 'Nur unvollständige Szenen (1)' }).click();
  await expect(page.getByRole('button', { name: /Szene \d+ bearbeiten/ })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Szene 2 bearbeiten' })).toBeVisible();
  await page.getByRole('button', { name: 'Weiter zum Export' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dein Storyboard exportieren');
  await expect(page.getByRole('note')).toContainText('unvollständig');

  await page.getByRole('button', { name: 'Zurück zur Prüfung' }).click();
  await page.getByRole('button', { name: 'Szene 2 bearbeiten' }).click();
  await page.getByLabel('Thema / Inhalt').nth(1).fill('Auswertung');
  await page.getByLabel('Sprechertext / Notizen').nth(1).fill('Das war unser Ergebnis.');
  await page.getByRole('button', { name: 'Prüfen & Abschließen' }).click();
  await expect(page.getByRole('button', { name: 'Nur unvollständige Szenen (0)' })).toBeVisible();
  await page.getByRole('button', { name: 'Weiter zum Export' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dein Storyboard ist fertig!');
});
