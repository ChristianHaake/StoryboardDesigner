import { defineConfig } from 'vitest/config';

// Independent of Vite, the browser, app state and the i18next setup file.
export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: [],
    include: [
      'tests/domain-isolation.test.ts',
      'src/domain/projectCodec.test.ts',
      'src/domain/sceneStatus.test.ts',
    ],
  },
});
