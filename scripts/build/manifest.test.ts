import { describe, expect, it } from 'vitest';
import { BUILDERS } from './builders';
import { readManifest, rebuilt, staleness } from './manifest';

const manifest = readManifest();

describe('the built files', () => {
  it('records every builder that writes through the manifest, and only those', () => {
    expect(Object.keys(manifest).sort()).toEqual(Object.keys(BUILDERS).sort());
  });

  it.each(Object.entries(manifest))('%s: its outputs, inputs and files are the ones it recorded', (name, build) => {
    expect(staleness(name, build)).toEqual([]);
  });

  it.each(Object.entries(manifest))('%s: a rebuild gives the committed files, byte for byte', (name, build) => {
    expect(rebuilt(name, build, BUILDERS[name]())).toEqual([]);
  }, 120_000);

  it('names what changed and the command that rebuilds it', () => {
    const [name, build] = Object.entries(manifest)[0];
    const [output, ...rest] = Object.keys(build.outputs);
    const [input] = Object.keys(build.pinned);
    const edited = { ...build, outputs: { ...build.outputs, [output]: 'edited' }, pinned: { ...build.pinned, [input]: 'older' } };
    expect(staleness(name, edited)).toEqual([
      `${name}: input ${input} changed; run ${build.command}`,
      `${name}: output ${output} changed; run ${build.command}`,
    ]);
    expect(rebuilt(name, build, { [output]: 'new text' })).toEqual([
      ...rest.map(path => `${name}: it no longer builds ${path}; run ${build.command}`),
      `${name}: a rebuild changes ${output}; run ${build.command}`,
    ]);
  });
});
