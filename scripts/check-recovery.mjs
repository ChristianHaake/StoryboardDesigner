import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/** Serve only an existing build directory; never read outside it, even through a symlink. */
async function serveBuild(directory) {
  const base = await realpath(directory);
  assert.ok((await stat(resolve(base, 'index.html'))).isFile(), `Missing build: ${directory}`);
  const server = createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405).end();
        return;
      }
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname.includes('\\') || pathname.includes('\0')) {
        response.writeHead(400).end();
        return;
      }
      let file = resolve(base, `.${pathname}`);
      const inside = (target) => {
        const rel = relative(base, target);
        return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
      };
      if (!inside(file)) {
        response.writeHead(403).end();
        return;
      }
      try {
        file = await realpath(file);
        if (!(await stat(file)).isFile()) file = resolve(base, 'index.html');
      } catch (error) {
        if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
        // Preserve SPA deep links, but do not mask missing static assets.
        if (extname(pathname)) {
          response.writeHead(404).end();
          return;
        }
        file = resolve(base, 'index.html');
      }
      file = await realpath(file);
      if (!inside(file)) {
        response.writeHead(403).end();
        return;
      }
      const contents = await readFile(file);
      response.writeHead(200, {
        'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      response.end(request.method === 'HEAD' ? undefined : contents);
    } catch (error) {
      response.writeHead(error instanceof URIError ? 400 : 500).end();
    }
  });
  await new Promise((resolveReady, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveReady);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: async () => {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
    },
  };
}

function projectFixture(medium) {
  const sceneId = `recovery-${medium}-scene`;
  return {
    version: '1.7',
    metaData: {
      id: `recovery-${medium}-project`,
      projectName: `Recovery ${medium}`,
      topic: 'Compatibility after the redesign',
      subject: 'Media studies',
      groupMembers: ['Example learner'],
      productType: 'custom',
      customMedium: medium,
      complexity: 'advanced',
      date: '2026-11-29',
    },
    prePlanning: {
      logline: 'A team prepares its school media project.',
      objective: 'Preserve every editable value.',
      roles: 'Presenter and editor',
      resources: 'Local example media',
    },
    fieldDefinitions: [
      { key: 'recovery-note', label: 'Recovery note', description: 'A custom field' },
    ],
    scenes: [
      {
        id: sceneId,
        orderIndex: 0,
        imageFileName: `images/${sceneId}.jpg`,
        title: `Retained ${medium} scene`,
        action: 'Original action before candidate edit',
        text: 'An introduction with punctuation: ä, é, ñ.',
        audio: { soundEffects: 'A quiet classroom' },
        location: 'School studio',
        materials: ['Microphone', 'Storyboard'],
        altText: 'Local recovery fixture image',
        imageFit: 'contain',
        customFields: { 'recovery-note': 'User-defined field survives' },
        comments: [
          {
            id: `comment-${medium}`,
            text: 'Please keep the introduction.',
            done: false,
            createdAt: '2026-11-29T12:00:00.000Z',
          },
        ],
      },
    ],
  };
}

async function exportProject(page) {
  await page.getByRole('button', { name: 'Datei', exact: true }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  const download = await downloadPromise;
  const file = await download.path();
  assert.ok(file, 'Project download produced no local file.');
  assert.match(download.suggestedFilename(), /\.storyboard$/);
  return { file, bytes: await readFile(file) };
}

function decodedArchive(bytes) {
  const entries = unzipSync(bytes);
  assert.ok(entries['data.json'], 'Export lacks data.json');
  return { entries, project: JSON.parse(strFromU8(entries['data.json'])) };
}

async function runVariant(browser, candidateUrl, recoveryUrl, medium, imageBytes) {
  const context = await browser.newContext({
    locale: 'de-DE',
    serviceWorkers: 'block',
    acceptDownloads: true,
  });
  await context.route('https://**', (route) => route.abort('blockedbyclient'));
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  try {
    const fixture = projectFixture(medium);
    const sceneId = fixture.scenes[0].id;
    const imagePath = fixture.scenes[0].imageFileName;
    const archive = zipSync({
      'data.json': strToU8(JSON.stringify(fixture)),
      [imagePath]: imageBytes,
    });
    await page.goto(candidateUrl);
    await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
      name: `${medium}.storyboard`,
      mimeType: 'application/zip',
      buffer: Buffer.from(archive),
    });
    await expect(page.locator('.editor-workspace')).toBeVisible();
    await expect(page.locator(`#text-${sceneId}`)).toHaveValue(fixture.scenes[0].text);
    const editedAction = `Edited in candidate (${medium}); keep this after recovery.`;
    await page.locator(`#action-${sceneId}`).fill(editedAction);
    fixture.scenes[0].action = editedAction;
    const candidateExport = await exportProject(page);
    const candidate = decodedArchive(candidateExport.bytes);
    assert.deepEqual(
      candidate.project,
      fixture,
      `${medium}: candidate export changed fixture data.`,
    );
    assert.deepEqual(
      Buffer.from(candidate.entries[imagePath]),
      Buffer.from(imageBytes),
      `${medium}: candidate changed image bytes.`,
    );

    await page.goto(recoveryUrl);
    await page.locator('input[accept=".storyboard,.zip"]').setInputFiles(candidateExport.file);
    await expect(page.locator(`#action-${sceneId}`)).toHaveValue(editedAction);
    await expect(page.locator(`#text-${sceneId}`)).toHaveValue(fixture.scenes[0].text);
    await expect(page.locator('.editor-workspace')).toHaveCount(0);
    if (medium === 'image') {
      await expect(page.locator(`article#scene-${sceneId} img`).first()).toBeVisible();
    }
    await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
    await page
      .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
      .getByRole('button', { name: 'Kommentare', exact: true })
      .click();
    await expect(page.getByText(fixture.scenes[0].comments[0].text, { exact: true })).toBeVisible();
    // Reload proves the recovery build can restore its own IndexedDB state too.
    await expect(page.locator('header').first().getByRole('status')).toContainText('Gespeichert');
    await page.reload();
    await expect(page.locator(`#action-${sceneId}`)).toHaveValue(editedAction);
    const recoveryExport = await exportProject(page);
    const recovered = decodedArchive(recoveryExport.bytes);
    assert.deepEqual(
      recovered.project,
      candidate.project,
      `${medium}: recovery changed project data.`,
    );
    assert.deepEqual(
      Object.keys(recovered.entries).sort(),
      Object.keys(candidate.entries).sort(),
      `${medium}: archive entries differ.`,
    );
    for (const [name, contents] of Object.entries(candidate.entries)) {
      if (name !== 'data.json')
        assert.deepEqual(recovered.entries[name], contents, `${medium}: changed media ${name}`);
    }
    return {
      medium,
      projectVersion: recovered.project.version,
      imageSha256: createHash('sha256').update(imageBytes).digest('hex'),
      metadataAndCommentsPreserved: true,
    };
  } finally {
    await context.close();
  }
}

let candidateServer;
let recoveryServer;
let browser;
try {
  candidateServer = await serveBuild(resolve(root, 'dist'));
  recoveryServer = await serveBuild(resolve(root, 'dist-recovery'));
  browser = await chromium.launch();
  const imageBytes = new Uint8Array(await readFile(resolve(root, 'public/pwa-192x192.png')));
  for (const medium of ['audio', 'image']) {
    const result = await runVariant(
      browser,
      candidateServer.url,
      recoveryServer.url,
      medium,
      imageBytes,
    );
    console.log(`Recovery verified: ${JSON.stringify(result)}`);
  }
  console.log(
    'Compatible single-editor recovery build verified. This is not the previous production version and does not prove production rollback or deployment behavior.',
  );
} catch (error) {
  console.error(`Recovery verification failed: ${error.stack ?? error.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await candidateServer?.close();
  await recoveryServer?.close();
}
