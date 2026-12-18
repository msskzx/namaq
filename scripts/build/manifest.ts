import fs, { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { readInputs, readLock, sha256 } from '../inputs/pinned';

// see docs/data-pipelines.md

export const MANIFEST = 'data/build-manifest.json';
const LOCK_FILE = 'data/inputs.lock.json';
const ROOT = join(__dirname, '../..');

export interface Build {
  command: string;
  pinned: Record<string, string>;
  files: Record<string, string>;
  outputs: Record<string, string>;
}

export type Outputs = Record<string, string>;
export type Artifacts = Record<string, string | Buffer>;
export type Builder = () => Artifacts | Promise<Artifacts>;

const fileHash = (path: string) => sha256(readFileSync(join(ROOT, path)));
export const filesIn = (path: string): string[] => readdirSync(join(ROOT, path)).sort().flatMap(name => {
  const file = `${path}/${name}`;
  return statSync(join(ROOT, file)).isDirectory() ? filesIn(file) : [file];
});
const hashOf = (path: string) =>
  statSync(join(ROOT, path)).isDirectory() ? sha256(Buffer.from(filesIn(path).map(file => `${file} ${fileHash(file)}\n`).join(''))) : fileHash(path);
const sorted = <T>(entries: [string, T][]) => Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1)));

export const readManifest = (): Record<string, Build> => (existsSync(join(ROOT, MANIFEST)) ? JSON.parse(readFileSync(join(ROOT, MANIFEST), 'utf8')) : {});

export async function readsOf<T>(run: () => T | Promise<T>): Promise<{ result: T; reads: string[] }> {
  const reads = new Set<string>();
  const seen = (path: unknown) => {
    const inRepo = typeof path === 'string' ? relative(ROOT, path) : '';
    const code = /\.(ts|tsx|mts|cts)$/.test(inRepo) && !inRepo.startsWith('data/');
    if (inRepo && !inRepo.startsWith('..') && !/^(\.cache|node_modules)\//.test(inRepo) && inRepo !== LOCK_FILE && !code) reads.add(inRepo);
  };
  const { readFileSync: readFile, readdirSync: readDir } = fs;
  fs.readFileSync = ((path: unknown, ...rest: unknown[]) => (seen(path), (readFile as (...args: unknown[]) => unknown)(path, ...rest))) as typeof readFile;
  fs.readdirSync = ((path: unknown, ...rest: unknown[]) => (seen(path), (readDir as (...args: unknown[]) => unknown)(path, ...rest))) as typeof readDir;
  syncBuiltinESMExports();
  try {
    return { result: await run(), reads: [...reads].sort() };
  } finally {
    fs.readFileSync = readFile;
    fs.readdirSync = readDir;
    syncBuiltinESMExports();
  }
}

export function unnamedReads(named: string[], outputs: string[], reads: string[]): string[] {
  return reads.filter(path => !named.some(file => path === file || path.startsWith(`${file}/`)) && !outputs.includes(path));
}

export async function writeBuild(name: string, files: string[], build: Builder) {
  readInputs.clear();
  const { result: outputs, reads } = await readsOf(build);
  const unnamed = unnamedReads(files, Object.keys(outputs), reads);
  if (unnamed.length) throw new Error(`${name} reads files it does not name; add them to its writeBuild list:\n${unnamed.join('\n')}`);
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

export function rebuilt(name: string, build: Build, outputs: Artifacts): string[] {
  const current = (path: string) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path)) : undefined);
  return [
    ...Object.keys(build.outputs).filter(path => !(path in outputs)).map(path => `it no longer builds ${path}`),
    ...Object.keys(outputs).filter(path => !(path in build.outputs)).map(path => `it now builds ${path}, which it did not record`),
    ...Object.entries(outputs).filter(([path, text]) => !current(path)?.equals(Buffer.from(text))).map(([path]) => `a rebuild changes ${path}`),
  ].map(problem => `${name}: ${problem}; run ${build.command}`);
}
