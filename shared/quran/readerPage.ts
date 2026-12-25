import { HIZB } from './quranText/ayahWords';

// see docs/data-pipelines.md
export type ReaderItem = { surah: number } | { line: (string | number)[]; short?: boolean };

export type ReaderPageData = { juz: number; items: ReaderItem[] };

export type MushafItem = { surah: number } | { basmala: true } | { line: (string | number)[]; quarter?: number };

export type MushafPage = { juz: number; items: MushafItem[] };

export const spreadOf = (page: number) => (page % 2 ? [page, Math.min(604, page + 1)] : [page - 1, page]);

export function turn(page: number, spread: boolean, step: 1 | -1) {
  const from = spread ? spreadOf(page)[0] : page;
  return Math.min(604, Math.max(1, from + step * (spread ? 2 : 1)));
}

export function mushafPages(pages: { items: MushafItem[] }[]): Map<string, number> {
  const starts = new Map<string, number>();
  let surah = 0;
  let next = 1;
  pages.forEach((data, at) => {
    for (const item of data.items) {
      if ('surah' in item) [surah, next] = [item.surah, 1];
      if (!('line' in item)) continue;
      for (const token of item.line) {
        if (typeof token === 'number') next = token + 1;
        else if (!starts.has(`${surah}:${next}`)) starts.set(`${surah}:${next}`, at + 1);
      }
    }
  });
  return starts;
}

export type WordGroup = { word: string; marks: number[]; surah?: number; ayah?: number };

export const lineGroups = (tokens: (string | number)[]) =>
  tokens.reduce<WordGroup[]>((all, token) => {
    if (typeof token === 'string') all.push({ word: token, marks: [] });
    else if (all.length === 0) all.push({ word: '', marks: [token] });
    else all.at(-1)?.marks.push(token);
    return all;
  }, []);

export function pageGroups(items: (ReaderItem | MushafItem)[], top?: number): (WordGroup[] | null)[] {
  const lines = items.map(item => ('line' in item ? lineGroups(item.line) : null));
  let surah = top;
  let last = 0;
  lines.forEach((line, at) => {
    const item = items[at];
    if ('surah' in item) [surah, last] = [item.surah, 0];
    line?.forEach(group => {
      group.surah = surah;
      if (group.marks.length) last = group.marks.at(-1)!;
    });
  });
  let next: number | undefined;
  for (let at = lines.length - 1; at >= 0; at--) {
    if (!lines[at]) next = undefined;
    for (const group of [...(lines[at] ?? [])].reverse()) {
      if (group.marks.length) next = group.marks[0];
      group.ayah = next ?? last + 1;
    }
  }
  return lines;
}


export function wordPlaces(lines: readonly (WordGroup[] | null)[]): Map<WordGroup, number> {
  const next: Record<string, number> = {};
  return new Map(lines.flatMap(line => (line ?? []).filter(({ word }) => word && word !== HIZB).map(group => {
    const key = `${group.surah}:${group.ayah}`;
    next[key] = (next[key] ?? -1) + 1;
    return [group, next[key]] as const;
  })));
}

const pageAyat = new WeakMap<MushafItem[], Map<number | undefined, Map<string, string[]>>>();

function ayatOfPage(items: MushafItem[], top?: number): Map<string, string[]> {
  const tops = pageAyat.get(items) ?? new Map<number | undefined, Map<string, string[]>>();
  pageAyat.set(items, tops);
  let ayat = tops.get(top);
  if (!ayat) {
    ayat = new Map();
    for (const line of pageGroups(items, top)) for (const group of line ?? []) {
      if (!group.word) continue;
      const key = `${group.surah}:${group.ayah}`;
      ayat.set(key, [...ayat.get(key) ?? [], group.word]);
    }
    tops.set(top, ayat);
  }
  return ayat;
}

export function ayahWords(key: string, page: { items: MushafItem[] }, top?: number): string[] {
  const [surah, ayah] = key.split(':').map(Number);
  return [...ayatOfPage(page.items, top).get(`${surah}:${ayah}`) ?? []];
}

export async function pageOfAyah(
  surah: number,
  ayah: number,
  from: number,
  load: (page: number) => Promise<{ items: (ReaderItem | MushafItem)[] }>,
): Promise<number | null> {
  let current = 0;
  let next = 1;
  let open = true;
  for (let page = Math.max(1, from); page <= 604; page++) {
    for (const item of (await load(page)).items) {
      if ('surah' in item) {
        if (item.surah > surah) return null;
        [current, next, open] = [item.surah, 1, true];
        continue;
      }
      if (!('line' in item)) continue;
      for (const token of item.line) {
        if (typeof token === 'number') [next, open] = [token + 1, true];
        else if (open) {
          if (current === surah && next === ayah) return page;
          open = false;
        }
      }
    }
  }
  return null;
}

export function pageStart(data: MushafPage, surahBefore: number | undefined, lines = 3): { surah: number; words: (string | number)[] } {
  let surah = surahBefore ?? 1;
  const out: (string | number)[][] = [];
  for (const item of data.items) {
    if ('surah' in item && !out.length) surah = item.surah;
    if ('line' in item) out.push(item.line);
    if (out.length >= lines) break;
  }
  return { surah, words: out.flat() };
}
