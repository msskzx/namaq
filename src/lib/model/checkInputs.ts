import surahs from '@shared/data/quran/surahs.json';
import { loadIdentities, loadTitles } from '../catalog/identity';
import { loadCatalog } from '../catalog/loadCatalog';
import type { Entities } from './database';

export const mushafAyat = (): string[] => surahs.flatMap(surah => Array.from({ length: surah.numberOfAyat }, (_, k) => `${surah.number}:${k + 1}`));

export async function checkedEntities(): Promise<Entities> {
  const catalog = await loadCatalog();
  return {
    agents: loadIdentities().values(),
    events: [...catalog.battles, ...catalog.events].map(item => item.slug),
    titles: loadTitles().keys(),
    ayat: mushafAyat(),
    eventAyat: catalog.events.flatMap(event => (event.ayat ?? []).flatMap(range => [range.from, range.to].map(ayah => ({ event: event.slug, ayah })))),
    places: (catalog.places ?? []).map(place => place.slug),
    eventPlaces: catalog.battles.flatMap(battle => (battle.place ? [{ event: battle.slug, place: battle.place.value }] : [])),
    eventPeople: [
      ...catalog.battles.flatMap(battle => battle.participants.map(entry => ({ event: battle.slug, agent: entry.person, role: entry.relation ?? 'PARTICIPATED_IN' }))),
      ...catalog.events.flatMap(event => event.people.map(entry => ({ event: event.slug, agent: entry.person, role: 'STORY' as const }))),
    ],
  };
}
