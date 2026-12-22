import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { importsFrom } from '../ci/testScope.mjs';
import { APP_FILES, entryFor } from './appFiles';
import { BUILDERS } from './builders';
import { filesIn, readManifest, readsOf, rebuilt, unnamedReads } from './manifest';

const manifest = readManifest();
const names = Object.keys(BUILDERS);
const ROOT = join(__dirname, '../..');
const under = (path: string) => (statSync(join(ROOT, path)).isDirectory() ? filesIn(path) : [path]);
const SCRIPTS: Record<string, string> = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts;
const scriptOf = (name: string) => /tsx (scripts\/\S+\.ts)/.exec(SCRIPTS[name])?.[1];
const isData = (path: string) => path.endsWith('.json') || path.startsWith('shared/data/') || path.startsWith('data/');
const declares = (name: string, path: string) => Object.keys(manifest[name].files).some(file => path === file || path.startsWith(`${file}/`));
const builderOf = (path: string) => names.find(name => path in manifest[name].outputs);
const madeBy = (path: string) => {
  const entry = entryFor(path);
  const file = entry ? APP_FILES[entry] : undefined;
  return file && 'built' in file ? file.built : undefined;
};

describe('the built files', () => {
  it('records every builder that writes through the manifest, and only those', () => {
    expect(Object.keys(manifest).sort()).toEqual([...names].sort());
  });

  it.each(Object.entries(manifest))('%s: a rebuild gives the committed files, byte for byte, reading only the files it names', async (name, build) => {
    const { result, reads } = await readsOf(BUILDERS[name]);
    expect(rebuilt(name, build, result)).toEqual([]);
    expect(unnamedReads(Object.keys(build.files), Object.keys(build.outputs), reads).map(path => `${name} reads ${path} without naming it`)).toEqual([]);
  }, 120_000);

  it('counts a data file as read, but not the code a builder loads as it runs', async () => {
    const place = `data/entities/places/${readdirSync(join(ROOT, 'data/entities/places')).find(file => file.endsWith('.ts'))}`;
    const { reads } = await readsOf(() => [place, 'shared/sahih.ts', 'shared/data/quran/surahs.json'].map(path => readFileSync(join(ROOT, path))));
    expect(reads).toEqual([place, 'shared/data/quran/surahs.json']);
  });

  it('names what changed and the command that rebuilds it', () => {
    const [name, build] = Object.entries(manifest)[0];
    const [output, ...rest] = Object.keys(build.outputs);
    expect(rebuilt(name, build, { [output]: 'new text' })).toEqual([
      ...rest.map(path => `${name}: it no longer builds ${path}; run ${build.command}`),
      `${name}: a rebuild changes ${output}; run ${build.command}`,
    ]);
  });

  it('runs each builder after the builders whose files it reads', () => {
    const late = names.flatMap((name, at) => Object.keys(manifest[name].files).flatMap(under).flatMap(path => {
      const from = builderOf(path);
      return from && names.indexOf(from) >= at ? [`${name} reads ${path}, which ${from} builds no earlier`] : [];
    }));
    expect(late).toEqual([]);
  });

  it('reads no app file that a builder off the manifest makes', () => {
    const off = names.flatMap(name => Object.keys(manifest[name].files).flatMap(under).flatMap(path => {
      const maker = madeBy(path);
      return maker && !names.includes(maker) ? [`${name} reads ${path}, which ${maker} makes off the manifest`] : [];
    }));
    expect(off).toEqual([]);
  });

  it('names every data file its code imports among the files it reads', () => {
    const undeclared = names.flatMap(name => {
      const script = scriptOf(name);
      if (!script) return [`${name}: no tsx script in package.json`];
      const reached = [...(importsFrom(ROOT, [script]) as Set<string>)].filter(isData);
      return reached.filter(path => !(path in manifest[name].outputs) && !declares(name, path)).map(path => `${name} imports ${path} without naming it`);
    });
    expect(undeclared).toEqual([]);
  });

  it('builds the app files under the builder the app file list names', () => {
    const wrong = names.flatMap(name => Object.keys(manifest[name].outputs).flatMap(path => {
      const maker = madeBy(path);
      return maker && maker !== name ? [`${path}: built by ${name}, listed as ${maker}`] : [];
    }));
    expect(wrong).toEqual([]);
  });

  it('writes some file of every app file entry that names a builder on the manifest', () => {
    const unwritten = Object.entries(APP_FILES).flatMap(([key, file]) =>
      'built' in file && names.includes(file.built) && !Object.keys(manifest[file.built].outputs).some(path => entryFor(path) === key)
        ? [`${key}: ${file.built} writes no file of it`]
        : []);
    expect(unwritten).toEqual([]);
  });
});

it('compares binary artifacts without decoding invalid UTF-8', async () => {
  const { mkdtempSync, rmSync, writeFileSync } = await import('node:fs');
  const dir = mkdtempSync('.binary-');
  try {
    const file = join(dir,'content.sqlite');
    const build = {command:'test',files:{},pinned:{},outputs:{[file]:'hash'}};
    writeFileSync(file,Buffer.from([0,255]));
    expect(rebuilt('binary',build,{[file]:Buffer.from([0,255])})).toEqual([]);
    expect(rebuilt('binary',build,{[file]:Buffer.from([0,254])})).toHaveLength(1);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});
