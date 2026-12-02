import path from 'path';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    testTimeout: 30_000,
    exclude: [...configDefaults.exclude, '.claude/**', '.codex/**', '**/*.live.test.ts'],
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
