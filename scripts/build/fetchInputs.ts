import { servedBytes } from '../inputs/pinned';
import { readManifest } from './manifest';

// see docs/data-pipelines.md

const names = [...new Set(Object.values(readManifest()).flatMap(build => Object.keys(build.pinned)))].sort();
for (const name of names) servedBytes(name);
console.log(`${names.length} pinned inputs in .cache/inputs`);
