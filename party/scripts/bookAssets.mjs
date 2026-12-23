// see docs/adr/0040-a-published-book-keeps-its-address.md
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPOSITORY = 'https://github.com/msskzx/namaq.git';
const HEADERS = `/books/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=31536000, immutable
`;
const ADDED_OR_CHANGED = /^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [AM]\tdata\/books\/([\w-]+)\.json$/;

const git = (repo, ...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 64 * 1024 * 1024 });

export const bookAddress = (id, blob) => `/books/${id}.${blob.slice(0, 12)}.json`;

export function publishedBooks(repo, ref) {
  const log = git(repo, 'log', '--first-parent', '-m', '--no-renames', '--diff-filter=AM', '--format=', '--raw', '--no-abbrev', ref, '--', 'data/books');
  const versions = log.toString().split('\n').map(line => ADDED_OR_CHANGED.exec(line)).filter(Boolean).map(([, blob, id]) => ({ id, blob }));
  return [...new Map(versions.map(version => [bookAddress(version.id, version.blob), version]))].map(([address, version]) => ({ address, ...version }));
}

export function writeBookAssets(repo, ref, out) {
  const books = publishedBooks(repo, ref);
  if (!books.length) throw new Error(`No book in the history of ${ref}`);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'books'), { recursive: true });
  for (const { address, blob } of books) writeFileSync(join(out, address), git(repo, 'cat-file', 'blob', blob));
  writeFileSync(join(out, '_headers'), HEADERS);
  return books;
}

function main() {
  const out = fileURLToPath(new URL('../.assets', import.meta.url));
  if (process.env.WRANGLER_COMMAND === 'dev') return writeBookAssets(fileURLToPath(new URL('../..', import.meta.url)), 'HEAD', out);
  const clone = mkdtempSync(join(tmpdir(), 'namaq-books-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--bare', '--filter=blob:none', '--single-branch', '--branch', 'main', REPOSITORY, clone], { stdio: 'inherit' });
    return writeBookAssets(clone, 'main', out);
  } finally {
    rmSync(clone, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const { address } of main()) console.log(address);
