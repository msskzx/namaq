import type { BranchAyah } from './branches';
import { typedOrApart } from './joinedNames';
import { findText, firstLevel, searchable, searchQuery, wordKeys, type WordKeys } from './searchText';

export { searchable } from './searchText';

export type AyahHit = { key: string; page: number; words: string[]; from: number; to: number };
export type AyahSearch = { total: number; hits: AyahHit[] };
export type IndexedAyah = BranchAyah & { keys: WordKeys[]; owner: number[] };

export function indexAyat(ayat: BranchAyah[]): IndexedAyah[] {
  const known = new Map<string, WordKeys>();
  const keysOf = (part: string) => known.get(part) ?? known.set(part, wordKeys(part)).get(part)!;
  return ayat.map(ayah => {
    const parts = ayah.words.flatMap((word, index) => word.split(/\s+/).map(part => [keysOf(part), index] as const)).filter(([keys]) => keys.strict.length > 0);
    return { ...ayah, keys: parts.map(([keys]) => keys), owner: parts.map(([, index]) => index) };
  });
}

export function searchAyat(ayat: IndexedAyah[], query: string, limit = 30): AyahSearch {
  if (!searchable(query)) return { total: 0, hits: [] };
  const hits = typedOrApart(query, typed => {
    const wanted = searchQuery(typed);
    return firstLevel(wanted, level => ayat.flatMap(({ key, page, words, keys, owner }) => {
      const found = findText(keys, wanted, level);
      return found ? [{ key, page, words, from: owner[found.from], to: owner[found.to] }] : [];
    }));
  });
  return { total: hits.length, hits: hits.slice(0, limit) };
}
