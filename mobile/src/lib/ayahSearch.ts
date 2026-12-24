import * as ayatList from '@shared/quran/ayatList';
import { matchedAyahWords } from '@shared/search/ayat';
import { search } from '@shared/search/search';
import { bookDirectory } from './bookDirectory';
import { ayahOf } from './branches';

export const ayatFound = (query: string) => ayatList.ayatFound(bookDirectory().db, query);
export const surahAyatFound = (surah: number, query: string) => ayatList.surahAyatFound(bookDirectory().db, surah, query);

export async function ayahKeysFound(query: string, limit?: number): Promise<string[]> {
  const [found] = await search(bookDirectory().db, 'ayah', { query, limit });
  return found?.hits.map(({ ref }) => ref) ?? [];
}

export function litAyah(key: string, query: string): { words: string[]; lit: [number, number][] } {
  const words = ayahOf(key)?.words ?? [];
  return { words, lit: matchedAyahWords(words, query).map(({ from, to }) => [from, to]) };
}
