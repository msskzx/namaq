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
  };
}
