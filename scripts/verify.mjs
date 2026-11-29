import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
// Browser engines run separately in the CI matrix. Keep this command usable
// from a clean application checkout without an Agent-Memory checkout.
const steps = [
  ['run', 'creator:check'],
  ['run', 'test:release-tools'],
  ['run', 'typecheck'],
  ['run', 'format:check'],
  ['run', 'format-matrix:check'],
  ['run', 'lint', '--', '--max-warnings=0'],
  ['test'],
  ['run', 'test:domain'],
  ['run', 'test:coverage'],
  ['audit', '--audit-level=high'],
  ['run', 'license:check'],
  ['run', 'build'],
];
for (const args of steps) {
  console.log(`\nVerification: npm ${args.join(' ')}`);
  const result = spawnSync(npm, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error || result.status !== 0) {
    console.error(
      `Verification failed: npm ${args.join(' ')}${result.error ? ` (${result.error.message})` : ''}`,
    );
    process.exit(result.status ?? 1);
  }
}
console.log(
  '\nStatic verification passed. Run browser and deployment checks for the release candidate.',
);
