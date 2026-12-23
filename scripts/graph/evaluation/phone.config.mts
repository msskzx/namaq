import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@shared': resolve('shared'), '@': resolve('mobile/src') },
    extensions: ['.web.ts', '.web.tsx', '.ts', '.tsx', '.mjs', '.js', '.json'],
  },
  test: {
    setupFiles: ['scripts/graph/evaluation/openPhone.ts'],
    include: [
      'mobile/src/lib/{searchAll,ayahPage,links,tarajim}.test.ts',
      'shared/quiz/{sources,giveaway,sira}.test.ts',
    ],
    maxWorkers: 2,
    testTimeout: 60000,
  },
});
