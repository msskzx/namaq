import { printedPages } from '@shared/quran/quranData';
import surahRows from '@shared/data/quran/surahs.json';
import { ayahWords, mushafPages, type MushafPage } from '@shared/quran/readerPage';

export const PAGES = 604;

export function pageData(page: number): MushafPage {
  const data = printedPages()[page - 1];
  if (!data) throw Error('Missing mushaf page ' + page);
  return data;
}

export const surahs = surahRows;
export const ayahCounts: ReadonlyMap<number, number> = new Map(surahs.map(row => [row.number, row.numberOfAyat]));

export const surahBefore = (page: number) => surahs.findLast(row => row.page != null && row.page < page)?.number;

let starts: Map<string, number> | undefined;
export function pageOfAyah(key: string): number | undefined {
  starts ??= mushafPages(printedPages());
  return starts.get(key);
}

export function firstAyahOfPage(page: number): string {
  starts ??= mushafPages(printedPages());
  let before = '1:1';
  for (const [key, at] of starts) {
    if (at === page) return key;
    if (at > page) break;
    before = key;
  }
  return before;
}

export function ayahText(key: string): string {
  const surah = surahs.find(row => row.number === Number(key.split(':')[0]));
  for (let page = surah?.page ?? PAGES + 1; page <= PAGES; page++) {
    const words = ayahWords(key, pageData(page), surahBefore(page));
    if (words.length) return words.join(' ');
  }
  return '';
}

export const HIZB_MARK = '۞';

export const ayahMushafWords = (key: string): string[] => ayahMushafTokens(key).filter(word => word !== HIZB_MARK);

export function spanWords(keys: readonly string[], [from, until]: readonly [number, number] = [0, Infinity]) {
  let before = 0;
  return keys.map(key => {
    const all = ayahMushafWords(key);
    const [start, end] = [from, until].map(at => Math.max(0, Math.min(all.length, at - before)));
    before += all.length;
    return { key, from: start, whole: end === all.length, words: all.slice(start, end) };
  });
}

export function ayahMushafTokens(key: string): string[] {
  const start = pageOfAyah(key);
  if (!start) return [];
  const found: string[] = [];
  for (let page = start; page <= PAGES; page++) {
    const words = ayahWords(key, pageData(page), surahBefore(page));
    if (!words.length) break;
    found.push(...words);
  }
  return found;
}
