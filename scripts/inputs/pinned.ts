import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { mkdtempSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

// see docs/plans/data-pipeline/plan.md

export interface PinnedInput {
  readonly url: string;
  readonly sha256: string;
  readonly gzip?: boolean;
  readonly tarball?: boolean;
  readonly copy?: string;
  readonly cut?: { readonly from: string; readonly removed: string };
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
  if (process.env.NAMAQ_OFFLINE==='1') throw Error('Offline build cannot download '+url);
  return execFileSync('curl', ['-fsSL', url], { maxBuffer: 256 * 1024 * 1024 });
}

export const readInputs = new Set<string>();
const verified = new Set<string>();


export function intactCopy(path: string, sha: string): Buffer | undefined {
  if (!existsSync(path)) return undefined;
  const bytes = readFileSync(path);
  return sha256(bytes) === sha ? bytes : undefined;
}

export const keptAt = (input: PinnedInput) => (input.copy ? join(ROOT, input.copy) : join(CACHE, input.sha256));

export function missingInputs(names:string[]) {
  const lock = readLock();
  return names.filter(name=>{
    const input = lock[name];
    return !input || !intactCopy(keptAt(input),input.sha256);
  });
}

export function servedBytes(name: string): Buffer {
  const input = readLock()[name];
  if (!input) throw new Error(`no input named ${name} in data/inputs.lock.json`);
  readInputs.add(name);
  const cached = keptAt(input);
  if (verified.has(input.sha256)) return readFileSync(cached);
  const kept = intactCopy(cached, input.sha256);
  if (kept) {
    verified.add(input.sha256);
    return kept;
  }
  if (input.copy) throw new Error(`${name}: ${input.copy} is missing or is not the file pinned as ${input.sha256}. Restore it from git; no build downloads it.`);
  if (process.env.NAMAQ_OFFLINE==='1') throw Error('Missing or corrupt input '+name);
  const bytes = download(input.url);
  const got = sha256(bytes);
  if (got !== input.sha256)
    throw new Error(`${name}: ${input.url} now serves sha256 ${got}, pinned ${input.sha256}. Run npm run graph:ingest -- --pin ${name} to take the new copy on purpose.`);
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

export function withPinnedFolder<T>(name: string, read: (folder: string) => T): T {
  if (!readLock()[name]?.tarball) throw new Error(`${name} is not a tarball in data/inputs.lock.json`);
  const input = servedBytes(name);
  const folder = mkdtempSync(join(tmpdir(), 'namaq-input-'));
  try {
    execFileSync('tar', ['xzf', '-', '-C', folder], { input });
    return read(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

export function pruneCache(keep: ReadonlySet<string>): string[] {
  if (!existsSync(CACHE)) return [];
  const stale = readdirSync(CACHE).filter(name => !keep.has(name));
  for (const name of stale) rmSync(join(CACHE, name), { recursive: true, force: true });
  return stale;
}
