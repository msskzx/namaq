import catalogPassages from '../../../data/graph/readings/catalog-passages.json';
import contexts from '../../../data/graph/readings/utterance-context.json';
import { readSelection, siyarSource } from '../history/siyarSelection';
import surahs from '@shared/data/quran/surahs.json';
import { catalogCitations } from '../catalog/provenance';
import { badrNamed } from '../catalog/badr';
import { loadIdentities, loadTitles } from '../catalog/identity';
import { loadCatalog } from '../catalog/loadCatalog';
import { HADITH_BOOKS } from '@shared/links';
import { isHadithSource, legacyUnreviewed, type Catalog, type CatalogEvent, type CatalogReportSource, type CatalogStoryEvidence, type Provenance } from '../catalog/types';
import type { Entities } from './database';
import { loadModel } from './load';
import type { WorkFolder } from './types';

export const mushafAyat = (): string[] => surahs.flatMap(surah => Array.from({ length: surah.numberOfAyat }, (_, k) => `${surah.number}:${k + 1}`));

const hadithId = (book: string, number: number) => `hadith:${HADITH_BOOKS[book] ?? book}:${number}`;
const reportSource = (source: CatalogReportSource) => (isHadithSource(source) ? hadithId(source.slug, source.hadith) : `${source.slug}:${source.volume}:${source.page}`);
const evidenceSource = (evidence: CatalogStoryEvidence) =>
  'hadith' in evidence ? hadithId(evidence.source, evidence.hadith) : [evidence.source, ...(evidence.volume === undefined ? [] : [evidence.volume]), evidence.page].join(':');
const claimSources = (claims: Provenance) => (claims === legacyUnreviewed ? [] : claims.length ? claims.map(key => `claim:${key}`) : ['']);

function ayahRange(order: readonly string[], from: string, to: string): string[] {
  const first = order.indexOf(from);
  const last = order.indexOf(to);
  return first < 0 || last < first ? [`${from}..${to}`] : order.slice(first, last + 1);
}

// see docs/data-pipelines.md
export const storyPersonSources = (event: CatalogEvent) => [
  ...event.people.flatMap(({ person, claims }) => (claims ? claimSources(claims).map(source => ({ event: event.slug, agent: person, source, speaks: false })) : [])),
  ...(event.reports ?? []).flatMap(report => report.moments.flatMap(moment => [
    ...moment.people.map(person => ({ event: event.slug, agent: person, source: reportSource(report.source), speaks: false })),
    ...(moment.turns ?? []).flatMap(turn => (turn.speaker?.person ? [{ event: event.slug, agent: turn.speaker.person, source: reportSource(report.source), speaks: true }] : [])),
  ])),
];

export const BUKHARI_BADR = 'bukhari:tasmiyat-ahl-badr';
const cited = (claims: Provenance | undefined) => (claims === undefined || claims === legacyUnreviewed ? [] : claims);

export function catalogSelections(catalog: Catalog) {
  const keys = new Set(catalogCitations(catalog).flatMap(value => value.claims));
  const selected = [...catalogPassages, ...contexts].filter(row => keys.has(row.key));
  for (const row of selected) {
    if (!keys.delete(row.key)) throw Error('Duplicate catalog evidence ' + row.key);
  }
  if (keys.size) throw Error('Missing catalog evidence ' + [...keys].join(', '));
  return selected;
}

export function claimQuotes(catalog: Catalog) {
  return catalogSelections(catalog).map(({ key, passages }) => {
    if (!passages.length) throw Error('Missing catalog evidence ' + key);
    const quotes = passages.map(part => ({
      source: siyarSource, volume: String(part.volume), page: part.range, quote: readSelection(part, key).text,
    }));
    return { key, quotes };
  });
}

/** The people a book's own words put at an event. */
export const attending = (folders: readonly WorkFolder[], event: string) =>
  new Set(folders.flatMap(folder => folder.units.flatMap(({ assertions, identifications }) => {
    const live = new Map(identifications.filter(each => each.status !== 'REJECTED').map(each => [each.mention, each]));
    return assertions
      .filter(each => (each.predicate === 'PARTICIPATED_IN' || each.predicate === 'KILLED_IN') && 'object' in each.value && live.get(each.value.object)?.event === event)
      .flatMap(each => live.get(each.subject)?.agent ?? []);
  })));

export function entitiesOf(catalog: Catalog, identities = loadIdentities(), folders: readonly WorkFolder[] = loadModel('.')): Entities {
  const badr = catalog.battles.find(battle => battle.slug === 'badr');
  const { named, entries } = badrNamed([...identities.values()], new Set([...(badr?.participants.map(entry => entry.person) ?? []), ...attending(folders, 'badr')]));
  const order = mushafAyat();
  return {
    agents: identities.values(),
    events: [...catalog.battles, ...catalog.events].map(item => item.slug),
    titles: loadTitles().keys(),
    ayat: order,
    storySources: catalog.events.flatMap(event => (event.reports ?? []).map(report => ({ event: event.slug, source: reportSource(report.source), hadith: isHadithSource(report.source) }))),
    storyPeople: catalog.events.flatMap(storyPersonSources),
    storyAyat: catalog.events.flatMap(event => (event.ayat ?? []).flatMap(range => ayahRange(order, range.from, range.to).flatMap(ayah =>
      (range.evidence.length ? range.evidence.map(evidenceSource) : ['']).map(source => ({ event: event.slug, kind: range.kind, ayah, about: range.about, source }))))),
    places: (catalog.places ?? []).map(place => place.slug),
    eventPlaces: catalog.battles.flatMap(battle => (battle.place ? [{ event: battle.slug, place: battle.place.value }] : [])),
    eventPeople: [
      ...catalog.battles.flatMap(battle => battle.participants.map(entry => ({ event: battle.slug, agent: entry.person, role: entry.relation ?? 'PARTICIPATED_IN', claims: cited(entry.claims) }))),
      ...catalog.events.flatMap(event => event.people.map(entry => ({ event: event.slug, agent: entry.person, role: 'STORY' as const, claims: cited(entry.claims) }))),
    ],
    namedIn: badr ? [...named].map(agent => ({ event: badr.slug, agent, source: BUKHARI_BADR, entry: entries.get(agent)! })) : [],
    claims: claimQuotes(catalog),
  };
}

export async function checkedEntities(): Promise<Entities> {
  return entitiesOf(await loadCatalog());
}
