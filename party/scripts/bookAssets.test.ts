import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { publishedBooks, writeBookAssets } from './bookAssets.mjs';

let root: string;
let repo: string;
const git = (...args: string[]) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args]);
const commit = () => { git('add', '-A'); git('commit', '-q', '-m', 'books'); };
const book = (id: string) => join(repo, `data/books/${id}.json`);
const current = (id: string) => publishedBooks(repo, 'HEAD').find(version => version.id === id)!.address;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'books-'));
  repo = join(root, 'repo');
  mkdirSync(join(repo, 'data/books'), { recursive: true });
  git('init', '-q');
  writeFileSync(book('siyar'), '{"text":"الأولى"}');
  writeFileSync(book('itqan'), '{"text":"الإتقان"}');
  commit();
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

it('keeps the address and the bytes of a version after the book changes or leaves the repository', () => {
  const out = join(root, 'out');
  const first = current('siyar');
  const itqan = current('itqan');
  writeFileSync(book('siyar'), '{"text":"الثانية"}');
  rmSync(book('itqan'));
  commit();
  const second = current('siyar');
  writeBookAssets(repo, 'HEAD', out);
  expect(second).not.toBe(first);
  expect(readFileSync(join(out, first), 'utf8')).toBe('{"text":"الأولى"}');
  expect(readFileSync(join(out, second), 'utf8')).toBe('{"text":"الثانية"}');
  expect(readFileSync(join(out, itqan), 'utf8')).toBe('{"text":"الإتقان"}');
});
