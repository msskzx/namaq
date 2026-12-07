import path from 'path';
import { configDefaults, defineConfig } from 'vitest/config';
import { appScope } from './scripts/ci/testScope.mjs';

const websiteTests = process.env.TEST_SCOPE === 'app' ? appScope(__dirname).websiteTests : [];

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    testTimeout: 30_000,
    exclude: [...configDefaults.exclude, '.claude/**', '.codex/**', '**/*.live.test.ts', ...websiteTests],
    projects: [
      { extends: true, test: { name: 'unit', include: ['**/*.test.ts'], environment: 'node' } },
      { extends: true, test: { name: 'components', include: ['**/*.test.tsx'], environment: 'jsdom' } },
    ],
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, './shared'),
      '@': path.resolve(__dirname, './src'),
    },
  },
});
