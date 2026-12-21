import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

// see docs/plans/data-pipeline/plan.md

export interface PinnedInput {
  readonly url: string;
  readonly sha256: string;
  readonly gzip?: boolean;
  readonly tarball?: boolean;
  readonly what: string;
}

const ROOT = join(__dirname, '../..');
export const LOCK = join(ROOT, 'data/inputs.lock.json');
const CACHE = join(ROOT, '.cache/inputs');

export function readLock(): Record<string, PinnedInput> {
  return JSON.parse(readFileSync(LOCK, 'utf8')) as Record<string, PinnedInput>;
}

export function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

export function download(url: string): Buffer {
  return execFileSync('curl', ['-fsSL', url], { maxBuffer: 256 * 1024 * 1024 });
}

export const readInputs = new Set<string>();
const verified = new Set<string>();
const extracted = new Set<string>();

export function intactCopy(path: string, sha: string): Buffer | undefined {
  if (!existsSync(path)) return undefined;
  const bytes = readFileSync(path);
  return sha256(bytes) === sha ? bytes : undefined;
}

export function servedBytes(name: string): Buffer {
  const input = readLock()[name];
  if (!input) throw new Error(`no input named ${name} in data/inputs.lock.json`);
  readInputs.add(name);
  const cached = join(CACHE, input.sha256);
  if (verified.has(input.sha256)) return readFileSync(cached);
  const kept = intactCopy(cached, input.sha256);
  if (kept) {
    verified.add(input.sha256);
    return kept;
  }
  const bytes = download(input.url);
  const got = sha256(bytes);
  if (got !== input.sha256)
    throw new Error(`${name}: ${input.url} now serves sha256 ${got}, pinned ${input.sha256}. Run npm run inputs:pin -- ${name} to take the new copy on purpose.`);
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(`${cached}.part`, bytes);
  renameSync(`${cached}.part`, cached);
  verified.add(input.sha256);
  return bytes;
}

export function pinnedBytes(name: string): Buffer {
  const bytes = servedBytes(name);
  return readLock()[name].gzip ? gunzipSync(bytes) : bytes;
}

export function pinnedText(name: string): string {
  return pinnedBytes(name).toString('utf8');
}

export function pinnedJson<T>(name: string): T {
  return JSON.parse(pinnedText(name)) as T;
}

export function pinnedFolder(name: string): string {
  if (!readLock()[name]?.tarball) throw new Error(`${name} is not a tarball in data/inputs.lock.json`);
  servedBytes(name);
  const sha = readLock()[name].sha256;
  const folder = join(CACHE, `${sha}.d`);
  if (!extracted.has(sha)) {
    rmSync(folder, { recursive: true, force: true });
    rmSync(`${folder}.part`, { recursive: true, force: true });
    mkdirSync(`${folder}.part`, { recursive: true });
    execFileSync('tar', ['xzf', join(CACHE, sha), '-C', `${folder}.part`]);
    renameSync(`${folder}.part`, folder);
    extracted.add(sha);
  }
  return folder;
}

export function pruneCache(keep: ReadonlySet<string>): string[] {
  if (!existsSync(CACHE)) return [];
  const stale = readdirSync(CACHE).filter(name => !keep.has(name));
  for (const name of stale) rmSync(join(CACHE, name), { recursive: true, force: true });
  return stale;
}
