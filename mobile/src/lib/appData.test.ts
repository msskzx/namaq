import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import files from '@shared/appDataFiles.json';
import lazyFiles from '@shared/lazyDataFiles.json';

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? (entry.name === 'node_modules' || entry.name === 'data' ? [] : walk(join(dir, entry.name))) : [join(dir, entry.name)]);
const phoneCode = () => [...walk('shared'), ...walk('mobile/src')].filter(path => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path));

describe('the data files that ship beside the code', () => {
  it('are all read by the loader before the app starts', () => {
    const loader = readFileSync('mobile/src/lib/appData.ts', 'utf8');
    expect([...loader.matchAll(/require\('@shared\/data\/(.+)\.json'\)/g)].map(match => match[1])).toEqual(files);
  });

  it('are read through dataOf by every module the phone runs', () => {
    const code = phoneCode();
    const listed = new RegExp(`^import (\\w+) from '[^']*data/(${files.join('|')})\\.json';$`, 'gm');
    const unread = code.flatMap(path => {
      const text = readFileSync(path, 'utf8');
      return [...text.matchAll(listed)].filter(([, name]) => text.split(name).length - 1 !== 2 || !text.includes(`dataOf(${name})`)).map(([line]) => `${path}: ${line}`);
    });
    expect(unread).toEqual([]);
  });

  it('read only when asked are read through lazyData, never at start', () => {
    const loader = readFileSync('mobile/src/lib/appData.ts', 'utf8');
    expect(lazyFiles.filter(name => loader.includes(`data/${name}.json`))).toEqual([]);
    const code = phoneCode();
    const listed = new RegExp(`^import (\\w+) from '[^']*data/(${lazyFiles.join('|')})\\.json';$`, 'gm');
    const readers = code.flatMap(path => {
      const text = readFileSync(path, 'utf8');
      return [...text.matchAll(listed)].filter(([, name]) => text.split(name).length - 1 !== 2 || !new RegExp(`lazyData(<[^>]+>)?\\(${name}\\)`).test(text)).map(([line]) => `${path}: ${line}`);
    });
    expect(readers).toEqual([]);
  });
});
