import { expect, test } from '@playwright/test';

const CASES = [
  {
    category: 'Video & Animation',
    format: 'Kurzfilm',
    textLabel: 'Sprechtext / Voiceover',
    textPlaceholder: 'Was wird gesprochen?',
  },
  {
    category: 'Video & Animation',
    format: 'Erklärvideo',
    textLabel: 'Voiceover',
    textPlaceholder: 'Was erklärt die Stimme?',
  },
  {
    category: 'Video & Animation',
    format: 'Stop-Motion',
    textLabel: 'Ton / Text (optional)',
    textPlaceholder: 'Welche Geräusche oder Texte begleiten die Szene?',
  },
  {
    category: 'Video & Animation',
    format: 'Social-Media-Clip',
    textLabel: 'Sprechtext / Caption',
    textPlaceholder: 'Was wird gesprochen oder eingeblendet?',
  },
  {
    category: 'Bildgeschichte',
    format: 'Fotostory',
    textLabel: 'Sprechblase / Dialogtext',
    textPlaceholder: 'Was steht in der Sprechblase oder im Bild?',
  },
  {
    category: 'Bildgeschichte',
    format: 'Comic',
    textLabel: 'Sprechblase / Dialogtext',
    textPlaceholder: 'Was steht in der Sprechblase oder im Bild?',
  },
  {
    category: 'Audio',
    format: 'Hörspiel',
    textLabel: 'Sprechtext / Dialog',
    textPlaceholder: 'Was wird gesprochen?',
  },
  {
    category: 'Audio',
    format: 'Podcast',
    textLabel: 'Sprechertext / Notizen',
    textPlaceholder: 'Welche Aussagen oder Notizen sind wichtig?',
  },
  {
    category: 'Bühne',
    format: 'Rollenspiel/Theater',
    textLabel: 'Sprechtext / Dialog',
    textPlaceholder: 'Was wird gesprochen?',
  },
] as const;

test.describe('format-specific reduced field matrix', () => {
  for (const testCase of CASES) {
    test(`${testCase.format} starts with its reduced basic fields`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('tab', { name: testCase.category }).click();
      await page.getByRole('button', { name: new RegExp(`^${testCase.format}`) }).click();

      await expect(page.getByRole('button', { name: /Einfach/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await page.getByLabel('Projektname *').fill(`Test ${testCase.format}`);
      await page.getByRole('button', { name: 'Zum Editor' }).click();
      await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();

      await expect(page.getByLabel(testCase.textLabel)).toBeVisible();
      await expect(page.getByLabel(testCase.textLabel)).toHaveAttribute(
        'placeholder',
        testCase.textPlaceholder,
      );
      await expect(page.getByLabel('Dialog', { exact: true })).toHaveCount(0);
    });
  }

  test('category tabs support arrow-key navigation', async ({ page }) => {
    await page.goto('/');
    const video = page.getByRole('tab', { name: 'Video & Animation' });
    await video.focus();
    await video.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Bildgeschichte' })).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Fotostory' })).toBeVisible();
  });

  test('custom format remains a secondary reduced entry point', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Eigene Idee/ }).click();
    await page.getByLabel('Projektname *').fill('Freies Projekt');
    await expect(page.getByRole('button', { name: 'Zum Editor' })).toBeDisabled();
    await page.getByLabel('Medium (Pflichtfeld)').selectOption('video');
    await page.getByRole('button', { name: 'Zum Editor' }).click();
    await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();

    await expect(page.getByLabel('Sprechtext / Voiceover')).toBeVisible();
    await expect(page.getByLabel('Dialog', { exact: true })).toHaveCount(0);
  });

  test('advanced video formats expose one camera size and movement field each', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: 'Video & Animation' }).click();
    await page.getByRole('button', { name: /^Social-Media-Clip/ }).click();
    await page.getByLabel('Projektname *').fill('Kamera');
    await page.getByText('Weitere Details', { exact: true }).click();
    await page.getByRole('button', { name: /Profi/ }).click();
    await page.getByRole('button', { name: 'Zum Editor' }).click();
    await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();
    await expect(page.getByLabel('Kameraeinstellung')).toHaveCount(1);
    await expect(page.getByLabel('Kamerabewegung')).toHaveCount(1);
  });
});
