import surahs from '@shared/data/quran/surahs.json';
import { badrNamed } from '../catalog/badr';
import { loadIdentities, loadTitles } from '../catalog/identity';
import { loadCatalog } from '../catalog/loadCatalog';
import { legacyUnreviewed, type Catalog } from '../catalog/types';
import type { Entities } from './database';

export const mushafAyat = (): string[] => surahs.flatMap(surah => Array.from({ length: surah.numberOfAyat }, (_, k) => `${surah.number}:${k + 1}`));

export const BUKHARI_BADR = 'bukhari:tasmiyat-ahl-badr';

export function entitiesOf(catalog: Catalog, identities = loadIdentities()): Entities {
  const badr = catalog.battles.find(battle => battle.slug === 'badr');
  const { named } = badrNamed([...identities.values()], new Set(badr?.participants.map(entry => entry.person)));
  return {
    agents: identities.values(),
    events: [...catalog.battles, ...catalog.events].map(item => item.slug),
    titles: loadTitles().keys(),
    ayat: mushafAyat(),
    eventAyat: catalog.events.flatMap(event => (event.ayat ?? []).flatMap(range => [range.from, range.to].map(ayah => ({ event: event.slug, ayah })))),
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
