import { pruneCache, readLock, servedBytes } from '../inputs/pinned';
import { phonePins } from '../graph/lock';
import { readManifest } from './manifest';

// see docs/data-pipelines.md

export function prepareInputs() {
  const names = [...new Set([...phonePins,...Object.values(readManifest()).flatMap(build => Object.keys(build.pinned))])].sort();
  for (const name of names) servedBytes(name);
  const shas = Object.values(readLock()).map(input => input.sha256);
  const pruned = pruneCache(new Set(shas.flatMap(sha => [sha, `${sha}.d`])));
  console.log(`${names.length} pinned inputs ready${pruned.length ? `, ${pruned.length} files no pin names removed from .cache/inputs` : ''}`);
}

if (process.argv[1]?.endsWith('/fetchInputs.ts')) prepareInputs();
