import { describe, expect, it } from 'vitest';
import type { CitationRecord } from '@/lib/history/batchSchema';
import { checkQuotedValues, collectQuotedValues, type LoadPage } from './quotedValueReport';
import { legacyUnreviewed, type Catalog, type Provenance } from './types';

const heading = '٣ - الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى * (ع)';
const continuation = 'ابْنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ بنِ كَعْبِ بنِ لُؤَيِّ بنِ غَالِبٍ.';
const seamed =
  'الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى بنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ بنِ كَعْبِ بنِ لُؤَيِّ بنِ غَالِبٍ';

const source = 'siyar-alam-al-nubala-risalah';
const pages: Record<string, string> = { [`${source}/v4/41`]: `${heading}\n\n${continuation}` };
const loadPage: LoadPage = (sourceSlug, volume, printedPage) => pages[`${sourceSlug}/v${volume}/${printedPage}`] ?? null;

const citation = (anchor: string): CitationRecord => ({
  sourceSlug: source,
  passageAnchor: anchor,
  extractionUrl: `https://shamela.ws/book/10906/${anchor}`,
  excerptArabic: heading,
  accessedAt: '2026-01-01',
});

const claimKey = 'events/islam-of-az-zubayr.description';
const citationsByClaim = new Map<string, CitationRecord[]>([[claimKey, [citation('4/41-p1')]]]);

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
          fields: { location: { value: 'بُنُ حُظَيْنٍ', claims }, hijriYear: { value: 3, claims } },
          participants: [{ person: 'hamzah', isMuslim: true, claims, summary: { value: 'قُتِلَ', claims } }],
        },
      ],
      events: [{ kind: 'EVENT', slug: 'hijrah', name: 'الهجرة', type: 'OTHER', fields: {}, people: [{ person: 'muhammad', claims }] }],
      utterances: [
        { kind: 'UTTERANCE', slug: 'u', utteranceKind: 'POETRY', textArabic: { value: 'كَانَ', claims }, fields: {} },
      ],
    });
    expect(rows.map((entry) => entry.path)).toEqual([
      'battles/uhud.location',
      'battles/uhud.hamzah.summary',
      'utterances/u.textArabic',
    ]);
  });
});

describe('checkQuotedValues', () => {
  const check = (value: string, claims: Provenance, citations = citationsByClaim) =>
    checkQuotedValues(collectQuotedValues(catalog({ value, claims })), citations, loadPage);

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
    const [row] = check(seamed, [claimKey], new Map(citationsByClaim).set(claimKey, [citation('1/5-p1')]));
    expect(row.status).toBe('out-of-scope');
  });

  it('reports a page the store does not hold as unresolved', () => {
    const [row] = check(seamed, [claimKey], new Map(citationsByClaim).set(claimKey, [citation('4/999-p1')]));
    expect(row).toMatchObject({ status: 'unresolved', detail: 'unresolved «4/999-p1»' });
  });

  it('reports a value whose claims no batch declares as having no evidence', () => {
    const [row] = check(seamed, ['nobody/claims']);
    expect(row.status).toBe('no-evidence');
  });
});
