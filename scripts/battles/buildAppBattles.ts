import { appBattles, appMoments } from '../../src/lib/catalog/appBattles';
import { appStories } from '../../src/lib/catalog/appStories';
import { appLife } from '../../src/lib/catalog/appLife';
import { appLinks, linksFile } from '../../src/lib/catalog/appLinks';
import { battleRosters, withDatabase } from '../../src/lib/model/buildDatabase';
import { eventFacts } from '../../src/lib/model/eventFacts';
import { loadModel } from '../../src/lib/model/load';
import { appPlaces } from '../../src/lib/catalog/appPlaces';
import { CATALOG_DIRS, loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { type Outputs, writeBuild } from '../build/manifest';

const json = (value: unknown) => `${JSON.stringify(value)}\n`;

export async function appBattlesOutputs(folders = loadModel('.')): Promise<Outputs> {
  const catalog = await loadCatalog();
  const { links, rosters, facts } = withDatabase(catalog, db => ({ links: appLinks(db), rosters: battleRosters(db), facts: eventFacts(db, folders) }), folders);
  const battles = appBattles(catalog, facts, undefined, undefined, undefined, rosters);
  return {
    'shared/data/places.json': json(appPlaces(catalog)),
    'shared/data/battles/battles.json': json(battles),
    'shared/data/battles/moments.json': json(appMoments(battles)),
    'shared/data/events/stories.json': json(appStories(catalog, facts)),
    'shared/data/events/life.json': json(appLife(catalog, facts, undefined, rosters)),
    'shared/data/links.json': linksFile(links),
  };
}

if (process.argv[1]?.endsWith('buildAppBattles.ts')) void writeBuild('battles:app', [...CATALOG_DIRS, 'data/entities/battleNames.json', 'data/entities/people', 'data/entities/titles', 'data/hadith/sahih', 'data/history/batches', 'data/history/sources/siyar-alam-al-nubala-risalah', 'data/works', 'shared/data/hadith/bukhari.json', 'shared/data/quran/mushaf', 'shared/data/quran/surahs.json', 'shared/data/tarajim/people.json'], appBattlesOutputs);
