import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Verify the source-distribution lock without accessing private Agent-Memory. */
export async function verifyCreator(root) {
  const base = await realpath(root);
  const lock = JSON.parse(await readFile(resolve(base, 'creator-source.lock.json'), 'utf8'));
  if (lock.version !== 1 || !/^[a-f0-9]{40}$/.test(lock.commit ?? '')) {
    throw new Error('Creator lock must contain version 1 and a full source commit.');
  }
  if (!lock.files || Array.isArray(lock.files) || Object.keys(lock.files).length === 0) {
    throw new Error('Creator lock contains no managed files.');
  }
  for (const [path, expected] of Object.entries(lock.files)) {
    if (!/^[a-f0-9]{64}$/.test(expected) || isAbsolute(path) || path.includes('\\')) {
      throw new Error(`Invalid Creator lock entry: ${path}`);
    }
    const target = await realpath(resolve(base, path));
    const rel = relative(base, target);
    if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) {
      throw new Error(`Creator target leaves the application checkout: ${path}`);
    }
    const actual = createHash('sha256')
      .update(await readFile(target))
      .digest('hex');
    if (actual !== expected) {
      throw new Error(
        `Creator source changed: ${path}. Move app changes into adapters or sync an approved reference.`,
      );
    }
  }
  return { commit: lock.commit, files: Object.keys(lock.files).length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  try {
    const result = await verifyCreator(root);
    console.log(`Creator: ${result.files} files match source ${result.commit}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
