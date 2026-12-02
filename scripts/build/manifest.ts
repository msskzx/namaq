import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { readInputs, readLock, sha256 } from '../inputs/pinned';

// see docs/data-pipelines.md

export const MANIFEST = 'data/build-manifest.json';
const ROOT = join(__dirname, '../..');

export interface Build {
  command: string;
  entry: string;
  code: Record<string, string>;
  pinned: Record<string, string>;
  files: Record<string, string>;
  outputs: Record<string, string>;
}

const hashOf = (path: string) => sha256(readFileSync(join(ROOT, path)));
const IMPORT = /(?:import|export)\s(?!type\s)[^'"]*?from\s+['"]((?:\.{1,2}|@shared|@)\/[^'"]+)['"]/g;

const ALIASES: [string, string][] = [['@shared/', 'shared/'], ['@/', 'src/']];

function resolved(from: string, spec: string) {
  const alias = ALIASES.find(([prefix]) => spec.startsWith(prefix));
  const base = alias ? alias[1] + spec.slice(alias[0].length) : join(dirname(from), spec);
  return [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find(path => existsSync(join(ROOT, path)) && !path.endsWith('/'));
}

export function codeOf(entry: string): Record<string, string> {
  const seen = new Set<string>();
  const walk = (path: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    if (!/\.tsx?$/.test(path)) return;
    for (const [, spec] of readFileSync(join(ROOT, path), 'utf8').matchAll(IMPORT)) {
      const next = resolved(path, spec);
      if (!next) throw new Error(`${path}: cannot find ${spec}`);
      walk(relative(ROOT, join(ROOT, next)));
    }
  };
  walk(entry);
  return Object.fromEntries([...seen].sort().map(path => [path, hashOf(path)]));
}

export const readManifest = (): Record<string, Build> => (existsSync(join(ROOT, MANIFEST)) ? JSON.parse(readFileSync(join(ROOT, MANIFEST), 'utf8')) : {});

export function writeBuild(name: string, entry: string, files: string[], outputs: Record<string, string>) {
  for (const [path, text] of Object.entries(outputs)) writeFileSync(join(ROOT, path), text);
  const lock = readLock();
  const build: Build = {
    command: `npm run ${name}`,
    entry,
    code: codeOf(entry),
    pinned: Object.fromEntries([...readInputs].sort().map(input => [input, lock[input].sha256])),
    files: Object.fromEntries([...files].sort().map(path => [path, hashOf(path)])),
    outputs: Object.fromEntries(Object.keys(outputs).sort().map(path => [path, hashOf(path)])),
  };
  const manifest = { ...readManifest(), [name]: build };
  writeFileSync(join(ROOT, MANIFEST), `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
}

export function staleness(name: string, build: Build): string[] {
  const lock = readLock();
  const changed = (kind: string, recorded: Record<string, string>, now: (path: string) => string | undefined) =>
    Object.entries(recorded).flatMap(([path, sha]) => (now(path) === sha ? [] : [`${kind} ${path} changed`]));
  const exists = (path: string) => (existsSync(join(ROOT, path)) ? hashOf(path) : undefined);
  const added = Object.keys(codeOf(build.entry)).filter(path => !(path in build.code)).map(path => `code ${path} is new`);
  return [
    ...changed('code', build.code, exists),
    ...added,
    ...changed('input', build.pinned, input => lock[input]?.sha256),
    ...changed('file', build.files, exists),
    ...changed('output', build.outputs, exists),
  ].map(problem => `${name}: ${problem}; run ${build.command}`);
}
