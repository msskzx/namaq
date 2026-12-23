import { sharedOpenings, withNext } from '../../shared/quran/branches';
import { chapterFamilies } from '../../shared/quran/chapterFamilies';
import { buildTreeGroups } from '../../shared/quran/phraseTrees';
import { buildSubtrees } from '../../shared/quran/subtrees';

export function branchCorpus(read:import('../../shared/quran/branches').BranchAyah[]){
  const byKey = new Map(read.map(ayah => [ayah.key, ayah]));
  const continuations = withNext(new Map([
    ...sharedOpenings(read),
    ...chapterFamilies(read).map(family => [family.id, family.keys.map(key => byKey.get(key)!)] as const),
  ]), read);
  const continued = new Map(continuations.map(ayah => [ayah.key, ayah]));
  const ayat = read.map(ayah => continued.get(ayah.key) ?? ayah);
  const { trees, subtrees } = buildSubtrees(buildTreeGroups(ayat), ayat);
  return {ayat,trees,subtrees};
}
