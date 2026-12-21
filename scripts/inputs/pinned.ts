import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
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
const verified = new Map<string, Buffer>();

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
  const kept = verified.get(input.sha256) ?? intactCopy(cached, input.sha256);
  if (kept) {
    verified.set(input.sha256, kept);
    return kept;
  }
  const bytes = download(input.url);
  const got = sha256(bytes);
  if (got !== input.sha256)
    throw new Error(`${name}: ${input.url} now serves sha256 ${got}, pinned ${input.sha256}. Run npm run inputs:pin -- ${name} to take the new copy on purpose.`);
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(`${cached}.part`, bytes);
  renameSync(`${cached}.part`, cached);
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
  if (!existsSync(folder)) {
    mkdirSync(`${folder}.part`, { recursive: true });
    execFileSync('tar', ['xzf', join(CACHE, sha), '-C', `${folder}.part`]);
    renameSync(`${folder}.part`, folder);
  }
  return folder;
}
