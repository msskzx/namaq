import { APP_BOOKS, bookFile } from '../../shared/books';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { appImports } from '../ci/testScope.mjs';
import { artifacts } from './artifacts';
import { APP_FILES, entryFor } from './appFiles';

const ROOT = join(__dirname, '../..');

const scriptsOf = (dir: string): Record<string, string> => JSON.parse(readFileSync(join(ROOT, dir, 'package.json'), 'utf8')).scripts;
const ROOT_SCRIPTS = scriptsOf('.');
const MOBILE_SCRIPTS = scriptsOf('mobile');

const isData = (path: string) => path.endsWith('.json') || path.startsWith('shared/data/');
const read = [...(appImports(ROOT) as Set<string>)].filter(isData);
const downloaded = APP_BOOKS.filter(book => !book.builtIn).map(book => bookFile(book.id));
const appFiles = [...read, ...downloaded].sort();

describe('every file the app reads', () => {
  it('finds the files the app imports and the books it downloads', () => {
    expect(read.some(path => path.startsWith('shared/data/'))).toBe(true);
    expect(downloaded.length).toBeGreaterThan(0);
  });

  it('is listed with what makes it', () => {
    expect(appFiles.filter(path => entryFor(path) === undefined)).toEqual([]);
  });

  it('lists only files the app reads', () => {
    expect(Object.keys(APP_FILES).filter(key => !appFiles.some(path => entryFor(path) === key))).toEqual([]);
  });

  it('names a builder or review script that exists', () => {
    const missing = Object.entries(APP_FILES).flatMap(([key, file]) => {
      if ('built' in file) return (file.mobile ? MOBILE_SCRIPTS : { ...ROOT_SCRIPTS, ...artifacts })[file.built] ? [] : [`${key}: ${file.built}`];
      if ('reviewed' in file) return ROOT_SCRIPTS[file.reviewed] ? [] : [`${key}: ${file.reviewed}`];
      return [];
    });
    expect(missing).toEqual([]);
  });
});
