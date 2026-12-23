import path from 'path';
import { configDefaults, defineConfig } from 'vitest/config';
import { appScope, manualGraphGlobs, manualGraphRoots } from './scripts/ci/testScope.mjs';

// see docs/data-pipelines.md
const manualGraph = process.env.TEST_SCOPE === 'graph';
const tests = (extension: string) => manualGraph
  ? manualGraphRoots.map(dir => dir + '/**/*.test.' + extension)
  : ['**/*.test.' + extension];
const websiteTests = process.env.TEST_SCOPE === 'app' ? appScope(__dirname).websiteTests : [];

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    testTimeout: 30_000,
    exclude: [...configDefaults.exclude, '.claude/**', '.codex/**', '**/*.live.test.ts', ...websiteTests, ...(manualGraph ? [] : manualGraphGlobs)],
    projects: [
      { extends: true, test: { name: 'unit', include: tests('ts'), environment: 'node' } },
      { extends: true, test: { name: 'components', include: tests('tsx'), environment: 'jsdom' } },
    ],
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, './shared'),
      '@': path.resolve(__dirname, './src'),
    },
  },
});
