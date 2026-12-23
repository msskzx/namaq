import { sliceRahmanHadith } from '@shared/quran/scenes/rahmanSlice';
import { readFileSync } from 'node:fs';
import { findHadith, type SahihText } from '@shared/sahih';
import { FATIHA_HADITH, MERCY_HADITH, SCENE_HADITH, type BuiltHadith, type SahihBookSlug, type SceneHadith } from '@shared/quran/scenes/rahman';

export const OUT = 'shared/data/quran/rahmanHadith.json';

export { PAGE_CHARS, SENTENCE_END, PAGE_END, SENTENCE_REACH, pageBreaks } from '@shared/quran/scenes/rahmanSlice';

const books = new Map<SahihBookSlug, SahihText>();
export const sahihBook = (name: SahihBookSlug) => {
  if (!books.has(name)) books.set(name, JSON.parse(readFileSync(`data/hadith/sahih/${name}.json`, 'utf8')) as SahihText);
  return books.get(name)!;
};

export function builtHadith(hadith: SceneHadith): BuiltHadith {
  const found = findHadith(sahihBook(hadith.book), hadith.n);
  if (!found) throw new Error(`no ${hadith.book} ${hadith.n} in data/hadith/sahih`);
  const routes = found.hadith.routes;
  return sliceRahmanHadith(hadith, routes);
}

export const buildRahmanHadith = (): Record<string, BuiltHadith> =>
  Object.fromEntries([FATIHA_HADITH, ...SCENE_HADITH, MERCY_HADITH].map(hadith => [hadith.id, builtHadith(hadith)]));
