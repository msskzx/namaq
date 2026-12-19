import surahs from '@shared/data/quran/surahs.json';
import { badrNamed } from '../catalog/badr';
import { loadIdentities, loadTitles } from '../catalog/identity';
import { loadCatalog } from '../catalog/loadCatalog';
import { HADITH_BOOKS } from '@shared/links';
import { isHadithSource, legacyUnreviewed, type Catalog, type CatalogReportSource, type CatalogStoryEvidence, type Provenance } from '../catalog/types';
import type { Entities } from './database';

export const mushafAyat = (): string[] => surahs.flatMap(surah => Array.from({ length: surah.numberOfAyat }, (_, k) => `${surah.number}:${k + 1}`));

const hadithId = (book: string, number: number) => `hadith:${HADITH_BOOKS[book] ?? book}:${number}`;
const reportSource = (source: CatalogReportSource) => (isHadithSource(source) ? hadithId(source.slug, source.hadith) : `${source.slug}:${source.volume}:${source.page}`);
const evidenceSource = (evidence: CatalogStoryEvidence) =>
  'hadith' in evidence ? hadithId(evidence.source, evidence.hadith) : [evidence.source, ...(evidence.volume === undefined ? [] : [evidence.volume]), evidence.page].join(':');
const claimSources = (claims: Provenance) => (claims === legacyUnreviewed ? [legacyUnreviewed] : claims.length ? claims.map(key => `claim:${key}`) : ['']);

function ayahRange(order: readonly string[], from: string, to: string): string[] {
  const first = order.indexOf(from);
  const last = order.indexOf(to);
  return first < 0 || last < first ? [`${from}..${to}`] : order.slice(first, last + 1);
}

export const BUKHARI_BADR = 'bukhari:tasmiyat-ahl-badr';

export function entitiesOf(catalog: Catalog, identities = loadIdentities()): Entities {
  const badr = catalog.battles.find(battle => battle.slug === 'badr');
  const { named } = badrNamed([...identities.values()], new Set(badr?.participants.map(entry => entry.person)));
  const order = mushafAyat();
  return {
    agents: identities.values(),
    events: [...catalog.battles, ...catalog.events].map(item => item.slug),
    titles: loadTitles().keys(),
    ayat: order,
    storySources: catalog.events.flatMap(event => (event.reports ?? []).map(report => ({ event: event.slug, source: reportSource(report.source), hadith: isHadithSource(report.source) }))),
    storyPeople: catalog.events.flatMap(event => [
      ...event.people.flatMap(({ person, claims }) => (claims ? claimSources(claims).map(source => ({ event: event.slug, agent: person, source, speaks: false })) : [])),
      ...(event.reports ?? []).flatMap(report => report.moments.flatMap(moment => [
        ...moment.people.map(person => ({ event: event.slug, agent: person, source: reportSource(report.source), speaks: false })),
        ...(moment.turns ?? []).flatMap(turn => (turn.speaker?.person ? [{ event: event.slug, agent: turn.speaker.person, source: reportSource(report.source), speaks: true }] : [])),
      ])),
    ]),
    storyAyat: catalog.events.flatMap(event => (event.ayat ?? []).flatMap(range => ayahRange(order, range.from, range.to).flatMap(ayah =>
      (range.evidence.length ? range.evidence.map(evidenceSource) : ['']).map(source => ({ event: event.slug, kind: range.kind, ayah, about: range.about, source }))))),
    places: (catalog.places ?? []).map(place => place.slug),
    eventPlaces: catalog.battles.flatMap(battle => (battle.place ? [{ event: battle.slug, place: battle.place.value }] : [])),
    eventPeople: [
      ...catalog.battles.flatMap(battle => battle.participants.map(entry => ({ event: battle.slug, agent: entry.person, role: entry.relation ?? 'PARTICIPATED_IN', sourced: entry.claims !== legacyUnreviewed }))),
      ...catalog.events.flatMap(event => event.people.map(entry => ({ event: event.slug, agent: entry.person, role: 'STORY' as const, sourced: entry.claims !== legacyUnreviewed }))),
    ],
    namedIn: badr ? [...named].map(agent => ({ event: badr.slug, agent, source: BUKHARI_BADR })) : [],
  };
}

export async function checkedEntities(): Promise<Entities> {
  return entitiesOf(await loadCatalog());
}
