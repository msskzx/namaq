import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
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

const fileHash = (path: string) => sha256(readFileSync(join(ROOT, path)));
export const filesIn = (path: string): string[] => readdirSync(join(ROOT, path)).sort().flatMap(name => {
  const file = `${path}/${name}`;
  return statSync(join(ROOT, file)).isDirectory() ? filesIn(file) : [file];
});
const hashOf = (path: string) =>
  statSync(join(ROOT, path)).isDirectory() ? sha256(Buffer.from(filesIn(path).map(file => `${file} ${fileHash(file)}\n`).join(''))) : fileHash(path);
const sorted = <T>(entries: [string, T][]) => Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1)));

export const readManifest = (): Record<string, Build> => (existsSync(join(ROOT, MANIFEST)) ? JSON.parse(readFileSync(join(ROOT, MANIFEST), 'utf8')) : {});

export function writeBuild(name: string, files: string[], build: () => Outputs) {
  readInputs.clear();
  const outputs = build();
  for (const [path, text] of Object.entries(outputs)) {
    mkdirSync(dirname(join(ROOT, path)), { recursive: true });
    writeFileSync(join(ROOT, path), text);
  }
  const lock = readLock();
  const record: Build = {
    command: `npm run ${name}`,
    pinned: sorted([...readInputs].map(input => [input, lock[input].sha256])),
    files: sorted(files.map(path => [path, hashOf(path)])),
    outputs: sorted(Object.keys(outputs).map(path => [path, fileHash(path)])),
  };
  writeFileSync(join(ROOT, MANIFEST), `${JSON.stringify(sorted(Object.entries({ ...readManifest(), [name]: record })), null, 1)}\n`);
}

export function rebuilt(name: string, build: Build, outputs: Outputs): string[] {
  const current = (path: string) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : undefined);
  return [
    ...Object.keys(build.outputs).filter(path => !(path in outputs)).map(path => `it no longer builds ${path}`),
    ...Object.keys(outputs).filter(path => !(path in build.outputs)).map(path => `it now builds ${path}, which it did not record`),
    ...Object.entries(outputs).filter(([path, text]) => current(path) !== text).map(([path]) => `a rebuild changes ${path}`),
  ].map(problem => `${name}: ${problem}; run ${build.command}`);
}
