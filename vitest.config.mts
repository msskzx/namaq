import path from 'path';
import { configDefaults, defineConfig } from 'vitest/config';
import { appScope, manualGraphGlobs, manualGraphRoots } from './scripts/ci/testScope.mjs';

// see docs/data-pipelines.md
const manualGraph = process.env.TEST_SCOPE === 'graph';
const tests = (extension: string) => manualGraph
  ? manualGraphRoots.map(dir => dir + '/**/*.test.' + extension)
  : ['**/*.test.' + extension];
const scope = manualGraph ? undefined : appScope(__dirname);
const websiteTests = process.env.TEST_SCOPE === 'app' ? scope!.websiteTests : [];
const phone = new Set(scope?.phoneTests);
const exclude = [...configDefaults.exclude, '.claude/**', '.codex/**', '**/*.live.test.ts', ...websiteTests, ...(manualGraph ? [] : manualGraphGlobs)];

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    ...(manualGraph ? { testTimeout: 120_000, hookTimeout: 120_000 } : { testTimeout: 30_000 }),
    exclude,
    env: { EXPO_PUBLIC_ALL_QUESTIONS: '1' },
    projects: [
      { extends: true, test: { name: 'unit', include: tests('ts'), exclude: [...exclude, ...phone], environment: 'node' } },
      ...(['ts', 'tsx'] as const).flatMap(ext => {
        const include = [...phone].filter(file => file.endsWith('.' + ext));
        return include.length ? [{ extends: true as const, test: { name: 'phone-' + ext, include, environment: ext === 'ts' ? 'node' : 'jsdom',
          setupFiles: ['scripts/graph/evaluation/openPhone.ts'] } }] : [];
      }),
      { extends: true, test: { name: 'components', include: tests('tsx'), exclude: [...exclude, ...phone], environment: 'jsdom' } },
    ],
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, './shared'),
      '@': path.resolve(__dirname, './src'),
    },
  },
});
