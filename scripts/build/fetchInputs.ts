import { pruneCache, readLock, servedBytes } from '../inputs/pinned';
import { readManifest } from './manifest';

// see docs/data-pipelines.md

const names = [...new Set(Object.values(readManifest()).flatMap(build => Object.keys(build.pinned)))].sort();
for (const name of names) servedBytes(name);
const shas = Object.values(readLock()).map(input => input.sha256);
const pruned = pruneCache(new Set(shas.flatMap(sha => [sha, `${sha}.d`])));
console.log(`${names.length} pinned inputs in .cache/inputs${pruned.length ? `, ${pruned.length} files no pin names removed` : ''}`);
