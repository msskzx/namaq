import { describe, expect, it } from 'vitest';
import type { ProfileEntry } from './profile';
import { tiesDiff } from './tiesDiff';

const entry = (predicate: ProfileEntry['predicate'], object: string) => ({ predicate, object }) as ProfileEntry;

describe('the catalog\'s ties against the model\'s, from both ends', () => {
  it('meets a father written on the father with the son\'s own «بن» in his entry', () => {
    const lines = tiesDiff(new Map([['abdullah-ibn-az-zubayr', [entry('CHILD_OF', 'az-zubayr-ibn-al-awwam')]]]), [
      { slug: 'az-zubayr-ibn-al-awwam', relations: [{ type: 'FATHER', to: 'abdullah-ibn-az-zubayr', claims: ['zubayr/sons'] }] },
    ]);
    expect(lines).toEqual([{ family: 'parent', pair: 'abdullah-ibn-az-zubayr>az-zubayr-ibn-al-awwam', type: 'FATHER', status: 'same', claims: ['zubayr/sons'], legacy: false }]);
  });

  it('keeps a tie the model has no predicate for, and one resting on no source, apart', () => {
    const lines = tiesDiff(new Map(), [
      { slug: 'hamzah-ibn-abd-al-muttalib', relations: [{ type: 'MILK_BROTHER', to: 'prophet-muhammad', claims: ['hamzah/rida-thuwaybah'] }, { type: 'WIFE', to: 'x', claims: 'legacy-unreviewed' }] },
    ]);
    expect(lines.map((line) => [line.family, line.status, line.legacy])).toEqual([['no-model-predicate', 'catalog-only', false], ['spouse', 'catalog-only', true]]);
  });
});
