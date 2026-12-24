import { createRequire } from 'node:module';

const { openContent } = createRequire(import.meta.url)('../graph/openContent.ts');
await openContent();
