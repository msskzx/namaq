import { writeFileSync } from 'node:fs';
import { measureOnWeb } from './webMeasure.mjs';

const sizes = await measureOnWeb('/tree-sizes', 'treeSizes');
const sorted = Object.fromEntries(Object.keys(sizes).sort().map(key => [key, sizes[key]]));
writeFileSync(new URL('../src/lib/treeSizes.json', import.meta.url), `${JSON.stringify(sorted)}\n`);
console.log(`${Object.keys(sorted).length} tree sizes written`);
