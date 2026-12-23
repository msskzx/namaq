import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { writeBookAssets } from './bookAssets.mjs';

let root: string;
let repo: string;
const git = (...args: string[]) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args]);
const commit = (files: Record<string, string | null>) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    if (text === null) rmSync(join(repo, path));
    else writeFileSync(join(repo, path), text);
  }
  git('add', '-A');
  git('commit', '-q', '-m', 'books');
};
const served = (address: string) => readFileSync(join(root, 'out', address), 'utf8');
const publish = () => writeBookAssets(repo, 'HEAD', join(root, 'out'));
const version = (n: number) => ({ 'shared/bookVersion.ts': `export const BOOK_VERSION = ${n};\n` });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'books-'));
  repo = join(root, 'repo');
  mkdirSync(repo);
  git('init', '-q');
  commit({ ...version(1), 'data/books/siyar.json': 'siyar 1', 'data/books/maqayis.json': 'maqayis 1', 'data/hadith/sahih/muslim.json': 'muslim 1' });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

it('keeps serving a book that has left the repository', () => {
  commit({ 'data/books/maqayis.json': null, 'data/hadith/sahih/muslim.json': null });
  publish();
  expect(served('books/v1/data/books/maqayis.json')).toBe('maqayis 1');
  expect(served('books/v1/data/hadith/sahih/muslim.json')).toBe('muslim 1');
});

it('gives a corrected book at its own address, and leaves the older folder alone after a new version', () => {
  commit({ 'data/books/siyar.json': 'siyar 1 corrected' });
  commit({ ...version(2), 'data/books/siyar.json': 'siyar 2' });
  commit({ 'data/books/siyar.json': 'siyar 2 corrected' });
  publish();
  expect(served('books/v1/data/books/siyar.json')).toBe('siyar 1 corrected');
  expect(served('books/v2/data/books/siyar.json')).toBe('siyar 2 corrected');
  expect(served('books/v2/data/books/maqayis.json')).toBe('maqayis 1');
});
