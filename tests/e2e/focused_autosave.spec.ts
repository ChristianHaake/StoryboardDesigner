import { expect, test } from '@playwright/test';

test('group members and materials survive reload without leaving the field', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Kurzfilm/ }).click();
  await page.locator('#projectName').fill('Focused autosave');
  const members = page.locator('#groupMembers');
  await members.fill('Anna, Ben');
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<unknown>((resolve, reject) => {
            const request = indexedDB.open('keyval-store');
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const database = request.result;
              const read = database
                .transaction('keyval')
                .objectStore('keyval')
                .get('storyboard-creator:v1:currentProject');
              read.onsuccess = () => {
                resolve(read.result?.project.metaData.groupMembers);
                database.close();
              };
              read.onerror = () => {
                reject(read.error);
                database.close();
              };
            };
          }),
      ),
    )
    .toEqual(['Anna', 'Ben']);
  await expect(members).toBeFocused();
  await page.reload();
  await expect(members).toHaveValue('Anna, Ben');
  await page.getByText('Weitere Details', { exact: true }).click();
  await page.getByRole('button', { name: /Profi/ }).click();
  await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
  await page.getByRole('button', { name: '+ Szene hinzufügen', exact: true }).click();
  const materials = page.locator('textarea[id^="materials-"]').first();
  await materials.fill('Kamera, Stativ');
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<unknown>((resolve, reject) => {
            const request = indexedDB.open('keyval-store');
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const database = request.result;
              const read = database
                .transaction('keyval')
                .objectStore('keyval')
                .get('storyboard-creator:v1:currentProject');
              read.onsuccess = () => {
                resolve(read.result?.project.scenes[0]?.materials);
                database.close();
              };
              read.onerror = () => {
                reject(read.error);
                database.close();
              };
            };
          }),
      ),
    )
    .toEqual(['Kamera', 'Stativ']);
  await expect(materials).toBeFocused();
  await page.reload();
  await expect(materials).toHaveValue('Kamera, Stativ');
});
