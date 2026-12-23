import { CATALOG_DIRS, loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { appPeople, VIRTUE_SAHIH_FILE, VIRTUE_NOT_PRAISE_FILE } from '../../src/lib/model/appPeople';
import { tieItem } from '../../shared/feedItems';
import { inAppOrder } from '../../shared/tarajim';
import { linkedPairs, peopleGraph } from '../../shared/tarajimGraph';
import { type Outputs, writeBuild } from '../build/manifest';
import { loadModel } from '../../src/lib/model/load';
import { personTies, withDatabase } from '../../src/lib/model/buildDatabase';

export async function appPeopleOutputs(folders = loadModel('.')): Promise<Outputs> {
  const catalog = await loadCatalog();
  const people = appPeople(catalog, folders, '.', undefined, undefined, withDatabase(catalog, personTies, folders));
  return {
    'shared/data/tarajim/people.json': `${JSON.stringify(people)}\n`,
    'shared/tarajimTiePairs.json': `${JSON.stringify(linkedPairs(peopleGraph(inAppOrder(people))).map((pair) => tieItem(pair.a, pair.b)))}\n`,
  };
}

if (process.argv[1]?.endsWith('buildAppPeople.ts')) void writeBuild('model:app-people', [...CATALOG_DIRS, VIRTUE_SAHIH_FILE, VIRTUE_NOT_PRAISE_FILE, 'data/entities', 'data/hadith/sahih', 'data/history/batches', 'data/history/sources', 'data/works', 'shared/data/quran/surahs.json', 'shared/data/tarajim/nasabSlips.json'], appPeopleOutputs);
