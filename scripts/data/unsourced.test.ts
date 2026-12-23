import { describe, expect, it } from 'vitest';
import { changed, recordedValues, stablePath, unsourcedValues } from './unsourced';

describe('values with no source', () => {
  it('only ever shrink: every one is listed in data/unsourced-values.json, and one that got a source is taken off', async () => {
    const { added, sourced } = changed(await unsourcedValues(), recordedValues());
    expect(added.map(line => `${line}: give the new value a source instead`)).toEqual([]);
    expect(sourced.map(line => `${line}: run npm run graph:validate -- --only=unsourced --shrink`)).toEqual([]);
  }, 60_000);

  it('names each value by id, so a new one cannot hide behind one that just got a source', () => {
    expect(changed({ a: ['x', 'new'] }, { a: ['x', 'old'] })).toEqual({ added: ['a: new'], sourced: ['a: old'] });
  });

  it('names a list item by its person or slug, so the id outlives a change in its position', () => {
    const battle = { participants: [{ person: 'zayd' }, { person: 'bilal', fields: { role: {} } }] };
    expect(stablePath(battle, 'participants[1].fields.role')).toBe('participants[bilal].fields.role');
  });
});
