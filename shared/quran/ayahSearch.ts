import type { BranchAyah } from './branches';
import { affixForms } from './normalize';
import { typedOrApart } from './joinedNames';
import { findText, searchable, searchQuery, wordKeys, type Level, type SearchQuery, type WordKeys } from './searchText';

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

const stem = (word: string) => affixForms(word)[0];

const endsWhole = (word: WordKeys, { strict, loose }: SearchQuery, level: Level) => {
  const [keys, asked] = level === 'strict' ? [[...word.strict, ...word.seat], strict] : [word.loose, loose];
  return keys.some(key => stem(key) === stem(asked[asked.length - 1]));
};

function ayatWritten(ayat: IndexedAyah[], query: string): AyahHit[] {
  const wanted = searchQuery(query);
  const at = (level: Level) => ayat.flatMap(({ key, page, words, keys, owner }) => {
    const found = findText(keys, wanted, level);
    return found ? [{ hit: { key, page, words, from: owner[found.from], to: owner[found.to] }, whole: endsWhole(keys[found.to], wanted, level) }] : [];
  });
  const strict = at('strict');
  if (strict.some(({ whole }) => whole) || wanted.loose.join('').length < 2) return strict.map(({ hit }) => hit);
  const loose = at('loose').filter(({ whole }) => whole || !strict.length).map(({ hit }) => hit);
  const shown = new Set(loose.map(({ key }) => key));
  return [...loose, ...strict.map(({ hit }) => hit).filter(({ key }) => !shown.has(key))];
}

export function searchAyat(ayat: IndexedAyah[], query: string, limit = 30): AyahSearch {
  if (!searchable(query)) return { total: 0, hits: [] };
  const hits = typedOrApart(query, typed => ayatWritten(ayat, typed));
  return { total: hits.length, hits: hits.slice(0, limit) };
}
