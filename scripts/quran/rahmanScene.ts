import { sliceRahmanHadith } from '@shared/quran/scenes/rahmanSlice';
import { sahihBook } from '../../src/lib/catalog/sahihText';
import { findHadith } from '@shared/sahih';
import { FATIHA_HADITH, MERCY_HADITH, SCENE_HADITH, type BuiltHadith, type SceneHadith } from '@shared/quran/scenes/rahman';

export function builtHadith(hadith: SceneHadith): BuiltHadith {
  const found = findHadith(sahihBook(hadith.book), hadith.n);
  if (!found) throw new Error(`no ${hadith.book} ${hadith.n} in selected edition`);
  const routes = found.hadith.routes;
  return sliceRahmanHadith(hadith, routes);
}

export const buildRahmanHadith = (): Record<string, BuiltHadith> =>
  Object.fromEntries([FATIHA_HADITH, ...SCENE_HADITH, MERCY_HADITH].map(hadith => [hadith.id, builtHadith(hadith)]));
