import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readInputs, readLock, sha256 } from '../inputs/pinned';

// see docs/data-pipelines.md

export const MANIFEST = 'data/build-manifest.json';
const ROOT = join(__dirname, '../..');

export interface Build {
  command: string;
  pinned: Record<string, string>;
  files: Record<string, string>;
  outputs: Record<string, string>;
}

export type Outputs = Record<string, string>;

const hashOf = (path: string) => sha256(readFileSync(join(ROOT, path)));
const sorted = <T>(entries: [string, T][]) => Object.fromEntries(entries.sort(([a], [b]) => a.localeCompare(b)));

export const readManifest = (): Record<string, Build> => (existsSync(join(ROOT, MANIFEST)) ? JSON.parse(readFileSync(join(ROOT, MANIFEST), 'utf8')) : {});

export function writeBuild(name: string, files: string[], outputs: Outputs) {
  for (const [path, text] of Object.entries(outputs)) writeFileSync(join(ROOT, path), text);
  const lock = readLock();
  const build: Build = {
    command: `npm run ${name}`,
    pinned: sorted([...readInputs].map(input => [input, lock[input].sha256])),
    files: sorted(files.map(path => [path, hashOf(path)])),
    outputs: sorted(Object.keys(outputs).map(path => [path, hashOf(path)])),
  };
  writeFileSync(join(ROOT, MANIFEST), `${JSON.stringify(sorted(Object.entries({ ...readManifest(), [name]: build })), null, 1)}\n`);
}

export function staleness(name: string, build: Build): string[] {
  const lock = readLock();
  const changed = (kind: string, recorded: Record<string, string>, now: (key: string) => string | undefined) =>
    Object.entries(recorded).flatMap(([key, sha]) => (now(key) === sha ? [] : [`${kind} ${key} changed`]));
  const exists = (path: string) => (existsSync(join(ROOT, path)) ? hashOf(path) : undefined);
  return [
    ...changed('input', build.pinned, input => lock[input]?.sha256),
    ...changed('file', build.files, exists),
    ...changed('output', build.outputs, exists),
  ].map(problem => `${name}: ${problem}; run ${build.command}`);
}

export function rebuilt(name: string, build: Build, outputs: Outputs): string[] {
  const current = (path: string) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : undefined);
  return [
    ...Object.keys(build.outputs).filter(path => !(path in outputs)).map(path => `it no longer builds ${path}`),
    ...Object.entries(outputs).filter(([path, text]) => current(path) !== text).map(([path]) => `a rebuild changes ${path}`),
  ].map(problem => `${name}: ${problem}; run ${build.command}`);
}
