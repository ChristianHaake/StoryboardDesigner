import { expect, test } from '../fixtures/persistent-webkit';

for (const step of ['editor', 'review', 'export']) {
  for (const action of ['pdf', 'print']) {
    test(`${action} preserves focus, window and pane scroll from ${step}`, async ({ page }) => {
      await page.goto('/beispiele');
      await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
      // Separate export positioning from asynchronous autosave status layout,
      // and explicitly verify that the illustrated example is persisted first.
      await expect
        .poll(
          () =>
            page.evaluate(
              () =>
                new Promise<boolean>((resolve, reject) => {
                  const open = indexedDB.open('keyval-store', 1);
                  open.onerror = () => reject(open.error);
                  open.onsuccess = () => {
                    const db = open.result;
                    const read = db
                      .transaction('keyval', 'readonly')
                      .objectStore('keyval')
                      .get('storyboard-creator:v1:currentProject');
                    read.onerror = () => {
                      reject(read.error);
                      db.close();
                    };
                    read.onsuccess = () => {
                      const stored = read.result;
                      const images = Object.values(stored?.images ?? {});
                      resolve(
                        stored?.project?.scenes?.length === 3 &&
                          images.length === 3 &&
                          images.every((image) => image instanceof Blob && image.size > 0),
                      );
                      db.close();
                    };
                  };
                }),
            ),
          { timeout: 15000, message: 'Example scenes and image blobs must be saved' },
        )
        .toBe(true);
      if (step !== 'editor') {
        await page.getByRole('button', { name: 'Prüfen & Abschließen', exact: true }).click();
      }
      if (step === 'export') {
        await page.getByRole('button', { name: 'Weiter zum Export', exact: true }).click();
      }
      await expect(page).toHaveURL(new RegExp(`/${step}$`));
      if (step === 'editor') await expect(page.locator('.editor-workspace')).toBeVisible();
      else await expect(page.locator('.editor-workspace')).toHaveCount(0);
      await expect(page.locator('main h1')).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled([...document.images].map((image) => image.decode()));
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
      });
      const button = page.getByRole('button', {
        name: action === 'print' ? 'Drucken' : step === 'export' ? 'Als PDF herunterladen' : 'PDF',
        exact: true,
      });
      await button.focus();
      await page.evaluate(() => {
        window.print = () => {
          window.dispatchEvent(new Event('beforeprint'));
          window.dispatchEvent(new Event('afterprint'));
        };
        window.scrollTo(0, 140);
        const panes = [
          ...document.querySelectorAll<HTMLElement>(
            '.editor-workspace__editor, .editor-workspace__preview',
          ),
        ];
        panes.forEach((pane) => {
          pane.scrollTop = 80;
        });
      });
      const download = action === 'pdf' ? page.waitForEvent('download') : undefined;
      // Capture the actual position at activation in the same browser task.
      // A separate evaluate call lets WebKit finish pre-existing focus scrolling
      // between the baseline and click, incorrectly attributing it to export.
      const before = await button.evaluate((element: HTMLButtonElement) => {
        const position = {
          scroll: window.scrollY,
          panes: [
            ...document.querySelectorAll<HTMLElement>(
              '.editor-workspace__editor, .editor-workspace__preview',
            ),
          ].map((pane) => pane.scrollTop),
          history: history.length,
        };
        element.click();
        return position;
      });
      if (download) await download;
      await expect(button).toBeEnabled();
      await expect(page.locator('#print-document-host')).toHaveCount(0);
      await expect(button).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(before.scroll);
      expect(
        await page.evaluate(() =>
          [
            ...document.querySelectorAll<HTMLElement>(
              '.editor-workspace__editor, .editor-workspace__preview',
            ),
          ].map((pane) => pane.scrollTop),
        ),
      ).toEqual(before.panes);
      expect(await page.evaluate(() => history.length)).toBe(before.history);
      await expect(page).toHaveURL(new RegExp(`/${step}$`));
    });
  }
}
