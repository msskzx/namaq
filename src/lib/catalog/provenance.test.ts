import { describe, expect, it } from 'vitest';
import { legacyUnreviewed, type Catalog } from './types';
import { awaitingEvidence, catalogProvenance } from './provenance';

const catalog = (over: Partial<Catalog> = {}): Catalog => ({ battles: [], events: [], utterances: [], ...over });

const badr = (claims: Catalog['battles'][number]['participants'][number]['claims']) => catalog({
  battles: [{ kind: 'BATTLE', slug: 'badr', name: 'اسم', participants: [{ person: 'someone', isMuslim: true, claims, summary: { value: 'قاتل', claims: ['pilot/two'] } }] }],
  events: [{ kind: 'EVENT', slug: 'saqifah', name: 'حدث', type: 'OTHER', fields: { hijriYear: { value: 11, claims: ['pilot/one'] } }, people: [] }],
});

describe('catalogProvenance', () => {
  it('finds a value however deeply it is nested, in battles and events', () => {
    expect(catalogProvenance(badr(legacyUnreviewed)).map((value) => `${value.subject}.${value.path}`)).toEqual([
      'battles/badr.participants[0]',
      'battles/badr.participants[0].summary',
      'events/saqifah.fields.hijriYear',
    ]);
  });
});

describe('awaitingEvidence', () => {
  it('returns only the values whose evidence is still owed', () => {
    expect(awaitingEvidence(badr(legacyUnreviewed))).toEqual([{ subject: 'battles/badr', path: 'participants[0]', claims: legacyUnreviewed }]);
  });

  it('is empty when every value is cited', () => {
    expect(awaitingEvidence(badr(['pilot/one']))).toEqual([]);
  });
});
