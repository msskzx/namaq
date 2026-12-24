import { describe, expect, it } from 'vitest';
import { checkQuotedValues, collectQuotedValues } from './quotedValueReport';
import { legacyUnreviewed, type Catalog, type Provenance } from './types';

const heading = '٣ - الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى * (ع)';
const continuation = 'ابْنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ بنِ كَعْبِ بنِ لُؤَيِّ بنِ غَالِبٍ.';
const seamed =
  'الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى بنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ بنِ كَعْبِ بنِ لُؤَيِّ بنِ غَالِبٍ';

const claimKey = 'events/islam-of-az-zubayr.description';
const passage = { volume: '4', quote: heading + '\n\n' + continuation };
const citationsByClaim = new Map([[claimKey, [passage]]]);

const catalog = (description?: { value: string; claims: Provenance }): Catalog => ({
  battles: [],
  events: [{ kind: 'EVENT', slug: 'islam-of-az-zubayr', name: 'إسلام الزبير', type: 'OTHER', fields: description ? { description } : {}, people: [] }],
  utterances: [],
});

describe('collectQuotedValues', () => {
  it('skips a value whose evidence is still owed', () => {
    expect(collectQuotedValues(catalog({ value: heading, claims: legacyUnreviewed }))).toEqual([]);
  });

  it('collects battle, event and utterance text', () => {
    const claims: Provenance = ['battle/uhud.location'];
    const rows = collectQuotedValues({
      battles: [
        {
          kind: 'BATTLE',
          slug: 'uhud',
          name: 'أُحُدٌ',
          fields: { hijriYear: { value: 3, claims } },
          participants: [{ person: 'hamzah', isMuslim: true, claims, summary: { value: 'قُتِلَ', claims } }],
        },
      ],
      events: [{ kind: 'EVENT', slug: 'hijrah', name: 'الهجرة', type: 'OTHER', fields: {}, people: [{ person: 'muhammad', claims }] }],
      utterances: [
        { kind: 'UTTERANCE', slug: 'u', utteranceKind: 'POETRY', textArabic: { value: 'كَانَ', claims }, fields: {} },
      ],
    });
    expect(rows.map((entry) => entry.path)).toEqual([
      'battles/uhud.hamzah.summary',
      'utterances/u.textArabic',
    ]);
  });
});

describe('checkQuotedValues', () => {
  const check = (value: string, claims: Provenance, citations = citationsByClaim) =>
    checkQuotedValues(collectQuotedValues(catalog({ value, claims })), citations);

  it('passes a value joined across the seam', () => {
    expect(check(seamed, [claimKey])).toEqual([
      { subject: 'events/islam-of-az-zubayr', path: 'events/islam-of-az-zubayr.description', status: 'pass' },
    ]);
  });

  it('fails an unvowelled value and says where it diverges', () => {
    const [fail] = check('الزبير بن العوام', [claimKey]);
    expect(fail).toMatchObject({ path: 'events/islam-of-az-zubayr.description', status: 'fail' });
    expect(fail.detail).toBe('matched «الز» | next «بير بن العوام» (diverges)');
  });

  it('skips a value whose citations are outside volumes 4 and 5', () => {
    const [row] = check(seamed, [claimKey], new Map(citationsByClaim).set(claimKey, [{ ...passage, volume: '1' }]));
    expect(row.status).toBe('out-of-scope');
  });

  it('does not join words from separate selections', () => {
    const split = [heading, continuation].map((quote) => ({ ...passage, quote }));
    const [row] = check(seamed, [claimKey], new Map([[claimKey, split]]));
    expect(row.status).toBe('fail');
  });

  it('reports a missing selection even when another supports the value', () => {
    const [row] = check(seamed, [claimKey, 'nobody/claims']);
    expect(row).toMatchObject({ status: 'unresolved', detail: 'nobody/claims' });
  });

  it('reports a value with no evidence', () => {
    const [row] = check(seamed, ['nobody/claims']);
    expect(row.status).toBe('no-evidence');
  });
});
