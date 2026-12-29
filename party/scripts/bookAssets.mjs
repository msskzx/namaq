// see docs/adr/0040-a-published-book-keeps-its-address.md
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPOSITORY = 'https://github.com/msskzx/namaq.git';
const VERSION_FILE = 'shared/bookVersion.ts';
const FOLDERS = ['data/books', 'data/hadith/sahih'];
const HEADERS = `/books/*
  Access-Control-Allow-Origin: *
`;

const git = (repo, ...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 64 * 1024 * 1024 });
const lines = output => output.toString().split('\n').filter(Boolean);

function versionAt(repo, commit) {
  if (!lines(git(repo, 'ls-tree', '--name-only', commit, VERSION_FILE)).length) return null;
  const version = /BOOK_VERSION = (\d+);/.exec(git(repo, 'show', `${commit}:${VERSION_FILE}`))?.[1];
  if (!version) throw new Error(`${VERSION_FILE} at ${commit} has no BOOK_VERSION`);
  return version;
}

export function publishedBooks(repo, ref) {
  const published = new Map();
  for (const commit of lines(git(repo, 'rev-list', '--first-parent', '--reverse', ref, '--', VERSION_FILE, ...FOLDERS))) {
    const version = versionAt(repo, commit);
    if (version === null) continue;
    for (const line of lines(git(repo, 'ls-tree', '-r', commit, ...FOLDERS))) {
      const [entry, path] = line.split('\t');
      if (path.endsWith('.json')) published.set(`/books/v${version}/${path}`, entry.split(' ')[2]);
    }
  }
  return published;
}

export function writeBookAssets(repo, ref, out) {
  const published = publishedBooks(repo, ref);
  if (!published.size) throw new Error(`No published book in the history of ${ref}`);
  rmSync(out, { recursive: true, force: true });
  for (const [address, blob] of published) {
    mkdirSync(dirname(join(out, address)), { recursive: true });
    writeFileSync(join(out, address), git(repo, 'cat-file', 'blob', blob));
  }
  writeFileSync(join(out, '_headers'), HEADERS);
  return [...published.keys()];
}

function writeAssets(repo, ref, out) {
  const published = writeBookAssets(repo, ref, out);
  cpSync(fileURLToPath(new URL('../site', import.meta.url)), out, { recursive: true });
  return published;
}

function main() {
  const out = fileURLToPath(new URL('../.assets', import.meta.url));
  if (process.env.WRANGLER_COMMAND === 'dev') return writeAssets(fileURLToPath(new URL('../..', import.meta.url)), 'HEAD', out);
  const clone = mkdtempSync(join(tmpdir(), 'namaq-books-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--bare', '--filter=blob:none', '--single-branch', '--branch', 'main', REPOSITORY, clone], { stdio: 'inherit' });
    return writeAssets(clone, 'main', out);
  } finally {
    rmSync(clone, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const address of main()) console.log(address);
