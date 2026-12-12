import { statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { APP_FILES, entryFor } from './appFiles';
import { BUILDERS } from './builders';
import { filesIn, readManifest, rebuilt } from './manifest';

const manifest = readManifest();
const names = Object.keys(BUILDERS);
const ROOT = join(__dirname, '../..');
const under = (path: string) => (statSync(join(ROOT, path)).isDirectory() ? filesIn(path) : [path]);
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

  it.each(Object.entries(manifest))('%s: a rebuild gives the committed files, byte for byte', (name, build) => {
    expect(rebuilt(name, build, BUILDERS[name]())).toEqual([]);
  }, 120_000);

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

  it('builds the app files under the builder the app file list names', () => {
    const wrong = names.flatMap(name => Object.keys(manifest[name].outputs).flatMap(path => {
      const maker = madeBy(path);
      return maker && maker !== name ? [`${path}: built by ${name}, listed as ${maker}`] : [];
    }));
    expect(wrong).toEqual([]);
  });
});
