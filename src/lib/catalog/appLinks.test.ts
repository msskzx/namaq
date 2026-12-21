import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kindOf } from '@shared/links';
import { withDatabase } from '../model/buildDatabase';
import { entitiesOf } from '../model/checkInputs';
import { openDatabase } from '../model/database';
import { appLinks, linksFile } from './appLinks';
import type { PersonIdentity } from './types';
import { loadCatalog } from './loadCatalog';
import type { Catalog, CatalogEvent, Provenance } from './types';

const story = (people: CatalogEvent['people'], ayat: CatalogEvent['ayat'] = []): CatalogEvent => ({
  kind: 'EVENT', slug: 'a-story', name: 'قصة', type: 'OTHER', fields: {}, people, ayat,
  reports: [{ source: { slug: 'sahih-al-bukhari', hadith: 4367, url: '' }, moments: [{ title: '', text: '', people: [] }] }],
});

const catalog = (over: Partial<Catalog>): Catalog => ({ battles: [], events: [], utterances: [], ...over });

function built(over: Partial<Catalog>, people: string[] = []) {
  const identities = new Map(people.map(slug => [slug, { slug, name: slug } as PersonIdentity]));
  const { db, problems } = openDatabase([], entitiesOf(catalog(over), identities));
  const links = appLinks(db);
  db.close();
  return { links, problems };
}

describe('every story link, both ways (owner, 2026-11-24)', async () => {
  const repo = await loadCatalog();
  const links = withDatabase(repo, appLinks);

  // The phone reads the file, not the catalog: a link written on a record reaches it only once the file is written again.
  it('is what the build database gives now (npm run battles:app)', () => {
    expect(readFileSync('shared/data/links.json', 'utf8')).toBe(linksFile(links));
  });

  it('shows every link from its other end too', () => {
    const entries = Object.entries(links);
    expect(entries.length).toBeGreaterThan(0);
    for (const [id, each] of entries)
      for (const link of each) expect(links[link.to]?.some(back => back.to === id && back.t === link.t), `${link.to} back to ${id}`).toBe(true);
  });

  it('holds no tie between two people, and only the links the app reads', () => {
    for (const [id, each] of Object.entries(links))
      for (const link of each) {
        expect(kindOf(id) === 'person' && kindOf(link.to) === 'person', `${id} ${link.t} ${link.to}`).toBe(false);
        expect(['TOLD_IN', 'IN_EVENT', 'SPEAKS_IN', 'RECITED', 'REVEALED_ABOUT']).toContain(link.t);
      }
  });

  // The same tie written on two records is one link with both sources.
  it('keeps a link written on two records once, with each record and source', () => {
    const about = (hadith: number): CatalogEvent['ayat'] => [{ kind: 'REVEALED_ABOUT', about: 'abu-bakr', from: '49:1', to: '49:1', evidence: [{ source: 'sahih-al-bukhari', hadith, quote: '', url: '' }] }];
    const { links: two } = built({ events: [story([{ person: 'abu-bakr' }], about(4367)), { ...story([{ person: 'abu-bakr' }], about(4845)), slug: 'b-story' }] }, ['abu-bakr']);
    expect(two['ayah:49:1']).toContainEqual({ t: 'REVEALED_ABOUT', to: 'person:abu-bakr', src: ['hadith:bukhari:4367', 'hadith:bukhari:4845'], at: ['event:a-story', 'event:b-story'] });
  });

  // A person in a story stands on the report that names them, not on every report of it.
  it('cites only the report whose moment names the person', () => {
    const told = story([]);
    const { links: one } = built({ events: [{ ...told, reports: [...told.reports!, { source: { slug: 'sahih-muslim', hadith: 1779, url: '' }, moments: [{ title: '', text: '', people: ['saad'] }] }] }] }, ['saad']);
    expect(one['person:saad']).toEqual([{ t: 'IN_EVENT', to: 'event:a-story', src: ['hadith:muslim:1779'], at: ['event:a-story'] }]);
  });

  it('refuses a link to a person with no record, one with no source, and one whose claim no batch holds', () => {
    expect(built({ events: [story([{ person: 'umar', claims: [] as unknown as Provenance }])] }, ['umar']).problems).toEqual([
      'story_person event=a-story agent=umar source= speaks=0: CHECK constraint failed: source <> \'\'',
    ]);
    expect(built({ events: [story([{ person: 'nobody', claims: ['k'] }])] }).problems.toSorted()).toEqual([
      'event_person event=a-story agent=nobody role=STORY: no agent row for agent=nobody',
      'event_person_claim event=a-story agent=nobody role=STORY claim=k: no claim row for claim=k',
      'story_person a-story nobody: shown with no source text to open (docs/data-pipelines.md)',
      'story_person event=a-story agent=nobody source=claim:k speaks=0: no agent row for agent=nobody',
    ]);
  });

  it('gives a range of ayat one link for each ayah in it, across a surah\'s end', () => {
    const { links: range } = built({ events: [story([], [{ kind: 'RECITED', from: '113:5', to: '114:1', evidence: [{ source: 'sahih-al-bukhari', hadith: 4367, quote: '', url: '' }] }])] });
    expect(range['event:a-story'].map(link => link.to)).toEqual(['ayah:113:5', 'ayah:114:1', 'hadith:bukhari:4367']);
  });

  it('refuses a range of ayat that runs backwards, and a hadith number that is no number', () => {
    expect(built({ events: [story([], [{ kind: 'RECITED', from: '114:1', to: '113:5', evidence: [{ source: 'sahih-al-bukhari', hadith: 4367, quote: '', url: '' }] }])] }).problems)
      .toEqual(['story_ayah event=a-story kind=RECITED ayah=114:1..113:5 source=hadith:bukhari:4367: no ayah row for ayah=114:1..113:5']);
    const told = story([]);
    expect(built({ events: [{ ...told, reports: [{ source: { slug: 'sahih-muslim', hadith: 0, url: '' }, moments: [] }] }] }).problems[0]).toMatch(/^story_source event=a-story source=hadith:muslim:0 hadith=1: CHECK constraint failed/);
  });
});
