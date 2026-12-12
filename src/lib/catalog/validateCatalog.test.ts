import { describe, expect, it } from 'vitest';
import { legacyUnreviewed, type Catalog, type CatalogOrdering } from './types';
import { validateCatalog, type KnownSlugs } from './validateCatalog';

const known: KnownSlugs = {
  people: new Set(['prophet-muhammad', 'someone']),
  claims: new Set(['pilot/one']),
};

const catalog = (over: Partial<Catalog> = {}): Catalog => ({ battles: [], events: [], utterances: [], ...over });

describe('validateCatalog', () => {
  it('passes a catalog whose every reference resolves', () => {
    const event = { kind: 'EVENT', slug: 'hijrah', name: 'الهجرة', type: 'OTHER', fields: { description: { value: 'هاجر', claims: ['pilot/one'] } }, people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] }] } as const;

    expect(validateCatalog(catalog({ events: [event] }), known)).toEqual([]);
  });

  // The partition ADR 0013 draws: attendance is the relation's, outcome the
  // status's, and Postgres cannot reject a crossing because status is an array.
  it('rejects a status the relation cannot carry', () => {
    const battle = {
      kind: 'BATTLE',
      slug: 'badr', name: 'اسم',
      participants: [{ person: 'prophet-muhammad', isMuslim: true, status: ['ABSENT_EXCUSED'], claims: ['pilot/one'] }],
    } as const;

    expect(validateCatalog(catalog({ battles: [battle] }), known)).toEqual([
      { path: 'battles/badr.prophet-muhammad', message: 'PARTICIPATED_IN cannot carry status ABSENT_EXCUSED' },
    ]);
  });

  it('accepts an outcome on a participation and an excuse on an absence', () => {
    const badr = {
      kind: 'BATTLE',
      slug: 'badr', name: 'اسم',
      participants: [
        { person: 'prophet-muhammad', isMuslim: true, status: ['INJURED'], claims: ['pilot/one'] },
        {
          person: 'someone',
          isMuslim: true,
          relation: 'ABSENT_FROM',
          status: ['ABSENT_EXCUSED'],
          summary: { value: 'كان في تجارة له بالشام', claims: ['pilot/one'] },
          claims: ['pilot/one'],
        },
      ],
    } as const;

    expect(validateCatalog(catalog({ battles: [badr] }), known)).toEqual([]);
  });

  // Owner, 2026-11-23: every place on the map names the book that places it and the GeoNames record of its pin.
  it('rejects a place with no book or no GeoNames record, a book not in the sources list, and a battle at no known place', () => {
    const bare = { kind: 'PLACE' as const, slug: 'nowhere', name: 'لا مكان', at: [0, 0] as const, books: [], geonames: [] };
    const unlisted = { ...bare, slug: 'unlisted', books: [{ source: 'a-blog', page: 1, shamela: 1, text: 'هنا' }], geonames: [1] };
    const unquoted = { ...bare, slug: 'unquoted', books: [{ source: 'yaqut-buldan', volume: 1, page: 1, shamela: 1, text: '' }], geonames: [1] };
    const battle = { kind: 'BATTLE' as const, slug: 'somewhere', name: 'غزوة', place: 'atlantis', participants: [] };
    expect(validateCatalog(catalog({ places: [bare, unlisted, unquoted], battles: [battle] }), known)).toEqual([
      { path: 'places/nowhere', message: 'no book places it' },
      { path: 'places/nowhere', message: 'no GeoNames record for its pin' },
      { path: 'places/unlisted', message: 'unknown book a-blog: list it in shared/sources.ts' },
      { path: 'places/unquoted', message: 'yaqut-buldan p. 1: no words quoted' },
      { path: 'battles/somewhere', message: 'unknown place atlantis' },
    ]);
  });

  it('accepts a battle slug the seed does not know, and still checks its people', () => {
    const subject = catalog({
      battles: [{ kind: 'BATTLE', slug: 'sariyyah-nakhlah', name: 'سرية نخلة', participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] }] }],
      events: [{ kind: 'EVENT', slug: 'somewhere', name: 'حدث', type: 'OTHER', fields: {}, people: [{ person: 'ghost', claims: ['pilot/one'] }] }],
    });

    expect(validateCatalog(subject, known)).toEqual([{ path: 'events/somewhere', message: 'unknown person ghost' }]);
  });

  // The column is a string so a new kind needs no migration, which puts the
  // whole burden of keeping it disciplined here.
  it('rejects an engagement outside the vocabulary', () => {
    const battle = (value: string) => ({
      kind: 'BATTLE' as const,
      slug: 'badr',
      name: 'غزوة بدر',
      fields: { engagement: { value: value as 'GHAZWAH', claims: ['pilot/one'] as const } },
      participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
    });

    expect(validateCatalog(catalog({ battles: [battle('SARIYYAH')] }), known)).toEqual([]);
    expect(validateCatalog(catalog({ battles: [battle('SKIRMISH')] }), known)).toEqual([
      { path: 'battles/badr.engagement', message: 'unknown engagement SKIRMISH' },
    ]);
  });

  it('checks the provenance of an engagement like any other value', () => {
    const battle = {
      kind: 'BATTLE' as const,
      slug: 'badr',
      name: 'غزوة بدر',
      fields: { engagement: { value: 'GHAZWAH' as const, claims: ['pilot/nope'] as const } },
      participants: [],
    };

    expect(validateCatalog(catalog({ battles: [battle] }), known)).toEqual([
      { path: 'battles/badr.engagement', message: 'no batch declares claim pilot/nope' },
    ]);
  });

  // The column is a string so a new kind needs no migration, which puts the
  // whole burden of keeping it disciplined here.
  it('rejects an engagement outside the vocabulary', () => {
    const battle = (value: string) => ({
      kind: 'BATTLE' as const,
      slug: 'badr',
      name: 'غزوة بدر',
      fields: { engagement: { value: value as 'GHAZWAH', claims: ['pilot/one'] as const } },
      participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
    });

    expect(validateCatalog(catalog({ battles: [battle('SARIYYAH')] }), known)).toEqual([]);
    expect(validateCatalog(catalog({ battles: [battle('SKIRMISH')] }), known)).toEqual([
      { path: 'battles/badr.engagement', message: 'unknown engagement SKIRMISH' },
    ]);
  });

  it('checks the provenance of an engagement like any other value', () => {
    const battle = {
      kind: 'BATTLE' as const,
      slug: 'badr',
      name: 'غزوة بدر',
      fields: { engagement: { value: 'GHAZWAH' as const, claims: ['pilot/nope'] as const } },
      participants: [],
    };

    expect(validateCatalog(catalog({ battles: [battle] }), known)).toEqual([
      { path: 'battles/badr.engagement', message: 'no batch declares claim pilot/nope' },
    ]);
  });

  // docs/plans/time-layer.md - dateParts validation for events and battles
  describe('dateParts validation', () => {
    it('accepts a valid hijri month for a battle', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: { hijriMonth: { value: 3, claims: ['pilot/one'] as const } },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toEqual([]);
    });

    it('accepts valid month and day together', () => {
      const event = {
        kind: 'EVENT' as const,
        slug: 'some-event',
        name: 'حدث',
        type: 'OTHER' as const,
        fields: {},
        dateParts: {
          hijriMonth: { value: 3, claims: ['pilot/one'] as const },
          hijriDay: { value: 12, claims: ['pilot/one'] as const },
        },
        people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ events: [event] }), known)).toEqual([]);
    });

    it('rejects a year zero, which the hijri era does not have', () => {
      const event = {
        kind: 'EVENT' as const,
        slug: 'some-event',
        name: 'حدث',
        type: 'OTHER' as const,
        fields: { hijriYear: { value: 0, claims: ['pilot/one'] as const } },
        people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ events: [event] }), known)).toEqual([
        { path: 'events/some-event.hijriYear', message: 'there is no hijri year zero' },
      ]);
    });

    it('rejects a hijri month of 13', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: { hijriMonth: { value: 13, claims: ['pilot/one'] as const } },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriMonth',
        message: 'a hijri month is 1 to 12',
      });
    });

    it('rejects a hijri month of 0', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: { hijriMonth: { value: 0, claims: ['pilot/one'] as const } },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriMonth',
        message: 'a hijri month is 1 to 12',
      });
    });

    it('rejects a non-integer hijri month 2.5', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: { hijriMonth: { value: 2.5, claims: ['pilot/one'] as const } },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriMonth',
        message: 'a hijri month is 1 to 12',
      });
    });

    it('rejects a hijri day of 31', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: {
          hijriMonth: { value: 3, claims: ['pilot/one'] as const },
          hijriDay: { value: 31, claims: ['pilot/one'] as const },
        },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriDay',
        message: 'a hijri day is 1 to 30',
      });
    });

    it('rejects a non-integer hijri day 15.5', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: {
          hijriMonth: { value: 3, claims: ['pilot/one'] as const },
          hijriDay: { value: 15.5, claims: ['pilot/one'] as const },
        },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriDay',
        message: 'a hijri day is 1 to 30',
      });
    });

    it('rejects a hijri day without a month', () => {
      const event = {
        kind: 'EVENT' as const,
        slug: 'some-event',
        name: 'حدث',
        type: 'OTHER' as const,
        fields: {},
        dateParts: { hijriDay: { value: 15, claims: ['pilot/one'] as const } },
        people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ events: [event] }), known)).toContainEqual({
        path: 'events/some-event.hijriDay',
        message: 'a day needs a month',
      });
    });

    it('rejects a hijri month with no claim behind this value', () => {
      const battle = {
        kind: 'BATTLE' as const,
        slug: 'badr',
        name: 'غزوة بدر',
        dateParts: { hijriMonth: { value: 3, claims: [] as unknown as ['pilot/one'] } },
        participants: [{ person: 'prophet-muhammad', isMuslim: true, claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ battles: [battle] }), known)).toContainEqual({
        path: 'battles/badr.hijriMonth',
        message: 'no claim behind this value',
      });
    });

    it('rejects a hijri month citing an unknown claim key', () => {
      const event = {
        kind: 'EVENT' as const,
        slug: 'some-event',
        name: 'حدث',
        type: 'OTHER' as const,
        fields: {},
        dateParts: { hijriMonth: { value: 3, claims: ['pilot/unknown'] as const } },
        people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ events: [event] }), known)).toContainEqual({
        path: 'events/some-event.hijriMonth',
        message: 'no batch declares claim pilot/unknown',
      });
    });

    it('accepts legacyUnreviewed for month and day', () => {
      const event = {
        kind: 'EVENT' as const,
        slug: 'some-event',
        name: 'حدث',
        type: 'OTHER' as const,
        fields: {},
        dateParts: {
          hijriMonth: { value: 3, claims: legacyUnreviewed },
          hijriDay: { value: 12, claims: legacyUnreviewed },
        },
        people: [{ person: 'prophet-muhammad', claims: ['pilot/one'] as const }],
      } as const;

      expect(validateCatalog(catalog({ events: [event] }), known)).toEqual([]);
    });
  });

  describe('orderings validation', () => {
    it('accepts a unit#span claim that the known spans hold, and still reports an unknown later event', () => {
      const known_ = { ...known, spans: new Set(['unit#span-one']) };
      const subject = catalog({
        events: [{ kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] }],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: ['unit#span-one'] as unknown as CatalogOrdering['claims'] }],
      });

      const issues = validateCatalog(subject, known_);
      expect(issues.filter(i => i.path.includes('ordering'))).toEqual([
        { path: 'orderings/first-before-second', message: 'unknown event or battle second' },
      ]);
    });

    it('rejects an ordering whose earlier event is unknown', () => {
      const subject = catalog({
        events: [{ kind: 'EVENT' as const, slug: 'later', name: 'آخر', type: 'OTHER' as const, fields: {}, people: [] }],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'unknown', later: 'later', source: 'src', claims: ['pilot/one'] }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues).toContainEqual({
        path: 'orderings/unknown-before-later',
        message: 'unknown event or battle unknown',
      });
    });

    it('rejects an ordering whose later event is unknown', () => {
      const subject = catalog({
        events: [{ kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] }],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'unknown', source: 'src', claims: ['pilot/one'] }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues).toContainEqual({
        path: 'orderings/first-before-unknown',
        message: 'unknown event or battle unknown',
      });
    });

    it('rejects an ordering with no claim behind it', () => {
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: [] as unknown as CatalogOrdering['claims'] }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues).toContainEqual({
        path: 'orderings/first-before-second',
        message: 'no claim behind this ordering',
      });
    });

    it('rejects an ordering that cites a claim key no batch declares', () => {
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: ['pilot/unknown'] }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues).toContainEqual({
        path: 'orderings/first-before-second',
        message: 'no batch declares claim pilot/unknown',
      });
    });

    it('rejects an ordering that cites a span ref not in known.spans', () => {
      const known_ = { ...known, spans: new Set<string>() };
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: ['unit#span-unknown'] as unknown as CatalogOrdering['claims'] }],
      });

      const issues = validateCatalog(subject, known_);
      expect(issues).toContainEqual({
        path: 'orderings/first-before-second',
        message: 'no model span unit#span-unknown',
      });
    });

    it('accepts an ordering that cites a span ref in known.spans', () => {
      const known_ = { ...known, spans: new Set(['unit#span-one']) };
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: ['unit#span-one'] as unknown as CatalogOrdering['claims'] }],
      });

      const issues = validateCatalog(subject, known_);
      expect(issues).toEqual([]);
    });

    it('accepts an ordering with legacyUnreviewed claims', () => {
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: legacyUnreviewed }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues.filter(i => i.path.includes('ordering'))).toEqual([]);
    });

    it('accepts an ordering between two known events with a known claim', () => {
      const subject = catalog({
        events: [
          { kind: 'EVENT' as const, slug: 'first', name: 'أول', type: 'OTHER' as const, fields: {}, people: [] },
          { kind: 'EVENT' as const, slug: 'second', name: 'ثاني', type: 'OTHER' as const, fields: {}, people: [] },
        ],
        orderings: [{ kind: 'ORDERING' as const, earlier: 'first', later: 'second', source: 'src', claims: ['pilot/one'] }],
      });

      const issues = validateCatalog(subject, known);
      expect(issues.filter(i => i.path.includes('ordering'))).toEqual([]);
    });
  });
});
