import { describe, expect, it } from 'vitest';
import { readManifest, staleness } from './manifest';

const manifest = readManifest();

describe('the built files', () => {
  it.each(Object.entries(manifest))('%s: every output is built from the code, inputs and files it records', (name, build) => {
    expect(staleness(name, build)).toEqual([]);
  });

  it('names what changed and the command that rebuilds it', () => {
    const [name, build] = Object.entries(manifest)[0];
    const [output] = Object.keys(build.outputs);
    const [code] = Object.keys(build.code);
    const [input] = Object.keys(build.pinned);
    const changed = { ...build, outputs: { ...build.outputs, [output]: 'edited' }, pinned: { ...build.pinned, [input]: 'older' } };
    const { [code]: _, ...rest } = build.code;
    expect(staleness(name, { ...changed, code: rest })).toEqual([
      `${name}: code ${code} is new; run ${build.command}`,
      `${name}: input ${input} changed; run ${build.command}`,
      `${name}: output ${output} changed; run ${build.command}`,
    ]);
  });
});
