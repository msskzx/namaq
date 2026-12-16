import { writeFileSync } from 'node:fs';
import { rahmanFingerprint } from './rahmanFingerprint.mjs';
import { measureOnWeb } from './webMeasure.mjs';

const heights = await measureOnWeb('/scene?id=rahman&measure=1', 'rahmanSizes');
const sorted = Object.fromEntries(Object.keys(heights).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(key => [key, heights[key]]));
writeFileSync(new URL('../src/lib/rahmanSizes.json', import.meta.url), `${JSON.stringify({ fingerprint: rahmanFingerprint(), heights: sorted }, null, 1)}\n`);
console.log(`${Object.keys(sorted).length} block heights written for fingerprint ${rahmanFingerprint()}`);
