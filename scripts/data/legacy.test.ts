import { describe, expect, it } from 'vitest';
import { grown, legacyCounts, recordedCounts } from './legacy';

describe('values with no source', () => {
  it('only ever shrink: no family has more than data/legacy-counts.json records, and a fall is written down', async () => {
    const { grew, shrank } = grown(await legacyCounts(), recordedCounts());
    expect(grew.map(line => `${line}: give the new value a source instead`)).toEqual([]);
    expect(shrank.map(line => `${line}: run npm run data:legacy -- --shrink`)).toEqual([]);
  }, 60_000);

  it('names the family that grew or shrank, with both counts', () => {
    expect(grown({ a: 3, b: 1, c: 2 }, { a: 2, b: 1, c: 4 })).toEqual({ grew: ['a: 2 → 3'], shrank: ['c: 4 → 2'] });
  });
});
