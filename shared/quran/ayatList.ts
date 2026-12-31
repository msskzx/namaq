import surahRows from '../data/quran/surahs.json';
import corpus from './quranText/corpus';
import { search } from '../search/search';
import type { SearchDb } from '../search/tables';
import { normalizeWord } from './normalize';
import { compactQuery } from './searchText';
import { searchSurahs, surahRank, westernDigits } from './surahSearch';

export type SurahRow = { number: number; name: string; nameTransliterated?: string | null; numberOfAyat: number };

export const SURAHS: SurahRow[] = surahRows;

const inSurah = (surah: number) => (ayah: { key: string }) => ayah.key.startsWith(`${surah}:`);

export const surahAyat = (surah: number) => corpus.ayat.filter(inSurah(surah));

function surahNamed(name: string): SurahRow | undefined {
  const rest = westernDigits(name).replace(/^سور[ةه]\s*/, '').trim();
  if (/^\d+$/.test(rest)) return SURAHS.find(row => row.number === Number(rest));
  if (!compactQuery(rest).join('')) return undefined;
  const short = compactQuery(rest).join('').replace(/^ال/, '').length < 2;
  const ranked = SURAHS.map(surah => ({ surah, rank: surahRank(surah, rest) })).filter(found => found.rank === 0 || (found.rank === 1 && !short));
  ranked.sort((a, b) => a.rank! - b.rank!);
  return ranked[0]?.surah;
}

export function typedAyah(query: string): string | null {
  if (normalizeWord(query.trim()).replace(/\s+/g, ' ') === 'ايه الكرسي') return '2:255';
  const ref = westernDigits(query.trim()).match(/^(.*?)[\s:]*(\d+)$/);
  if (!ref || !ref[1].trim()) return null;
  const surah = surahNamed(ref[1].trim());
  const ayah = Number(ref[2]);
  return surah && ayah >= 1 && ayah <= surah.numberOfAyat ? `${surah.number}:${ayah}` : null;
}

export const ayahFirst = (ref: string, keys: string[]) => [ref, ...keys.filter(key => key !== ref)];

const byWords = async (db: SearchDb, query: string, surah?: number) =>
  (await search(db, 'ayah', { query, parent: surah?.toString() })).flatMap(({ hits }) => hits.map(({ ref }) => ref));

export async function ayatFound(db: SearchDb, query: string) {
  const ref = typedAyah(query);
  if (ref) return { surahs: [], ayat: ayahFirst(ref, await byWords(db, query)) };
  const numbered = /^سور[ةه]\s*\d+$/.test(westernDigits(query.trim())) ? surahNamed(query.trim()) : undefined;
  return { surahs: numbered ? [numbered] : searchSurahs(SURAHS, query), ayat: await byWords(db, query) };
}

export async function surahAyatFound(db: SearchDb, surah: number, query: string) {
  const typed = westernDigits(query.trim());
  const count = SURAHS[surah - 1]?.numberOfAyat ?? 0;
  if (/^\d+$/.test(typed)) return Number(typed) >= 1 && Number(typed) <= count ? [`${surah}:${Number(typed)}`] : [];
  const ref = typedAyah(query);
  if (ref?.startsWith(`${surah}:`)) return [ref];
  return byWords(db, query, surah);
}
