import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { appImports } from '../ci/testScope.mjs';
import { APP_FILES, entryFor } from './appFiles';

const ROOT = join(__dirname, '../..');
const DOWNLOADED = ['data/books', 'data/hadith/sahih'];

const scriptsOf = (dir: string): Record<string, string> => JSON.parse(readFileSync(join(ROOT, dir, 'package.json'), 'utf8')).scripts;
const ROOT_SCRIPTS = scriptsOf('.');
const MOBILE_SCRIPTS = scriptsOf('mobile');

const isData = (path: string) => path.endsWith('.json') || path.startsWith('shared/data/');
const read = [...(appImports(ROOT) as Set<string>)].filter(isData);
const downloaded = DOWNLOADED.flatMap(dir => readdirSync(join(ROOT, dir)).filter(name => name.endsWith('.json')).map(name => `${dir}/${name}`));
const appFiles = [...read, ...downloaded].sort();

const filesUnder = (dir: string): string[] =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap(entry => (entry.isDirectory() ? filesUnder(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]));
const listedFolders = [...new Set(Object.keys(APP_FILES).map(key => key.slice(0, key.lastIndexOf('/'))))];
const onDisk = listedFolders.flatMap(dir => (existsSync(join(ROOT, dir)) ? filesUnder(dir) : []));

describe('every file the app reads', () => {
  it('finds the files the app imports and the books it downloads', () => {
    expect(read.some(path => path.startsWith('shared/data/'))).toBe(true);
    expect(downloaded.length).toBeGreaterThan(0);
  });

  it('is listed with what makes it', () => {
    expect(appFiles.filter(path => entryFor(path) === undefined)).toEqual([]);
  });

  it('lists only files that exist', () => {
    expect(Object.keys(APP_FILES).filter(key => !onDisk.some(path => entryFor(path) === key))).toEqual([]);
  });

  it('names a builder or review script that exists', () => {
    const missing = Object.entries(APP_FILES).flatMap(([key, file]) => {
      if ('built' in file) return (file.mobile ? MOBILE_SCRIPTS : ROOT_SCRIPTS)[file.built] ? [] : [`${key}: ${file.built}`];
      if ('reviewed' in file) return ROOT_SCRIPTS[file.reviewed] ? [] : [`${key}: ${file.reviewed}`];
      return [];
    });
    expect(missing).toEqual([]);
  });
});
