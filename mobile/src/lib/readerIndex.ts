import { westernDigits } from '@shared/quran/surahSearch';
import { once } from '@shared/once';
import { JUZ_INDEX } from '@shared/quran/juzIndex';
import { hizbLabel, juzName } from '@shared/quran/mushafMarks';
import { printedPages } from '@shared/quran/quranData';
import { HIZB } from '@shared/quran/quranText/ayahWords';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';

export const INDEX_TABS = [
  { key: 'surah', label: 'السور' }, { key: 'juz', label: 'الأجزاء' },
  { key: 'hizb', label: 'الأحزاب' }, { key: 'page', label: 'الصفحات' },
] as const;
export type IndexTab = typeof INDEX_TABS[number]['key'];
export type IndexStart = { page: number; tab: IndexTab };
export type Division = { label: string; key: string; page: number; number: number };

const divisions = once(() => {
  const hizb: Division[] = [];
  const page: Division[] = [];
  let surah = 0;
  let ayah = 1;
  printedPages().forEach(({ items }, i) => {
    for (const item of items) {
      if ('surah' in item) { surah = item.surah; ayah = 1; }
      if (!('line' in item)) continue;
      const quarter = item.quarter;
      const at = quarter ? Math.max(0, item.line.indexOf(HIZB)) : -1;
      item.line.forEach((token, index) => {
        if (typeof token === 'number') { ayah = token + 1; return; }
        if (page.length === i) page.push({ label: `صفحة ${num(i + 1)}`, key: `${surah}:${ayah}`, page: i + 1, number: i + 1 });
        if (quarter && index === at) hizb.push({ label: hizbLabel(quarter), key: `${surah}:${ayah}`, page: i + 1, number: Math.ceil(quarter / 4) });
      });
    }
  });
  const juz = JUZ_INDEX.map(row => ({ label: `الجزء ${juzName(row.juz)}`, number: row.juz, page: row.page, key: `${row.surah}:${row.ayah}` }));
  return { hizb, page, juz };
});

export const hizbAt = (page: number) => divisions().hizb.findLast(row => row.page <= page)?.number ?? 1;

export function indexDivisions(tab: Exclude<IndexTab, 'surah'>, page: number, query: string) {
  const term = westernDigits(query.trim());
  const prefix = { page: 'صفحة', juz: 'الجزء', hizb: 'الحزب' }[tab];
  const number = term.startsWith(prefix) ? term.slice(prefix.length).trim() : term;
  const all = divisions()[tab];
  const current = all.findLast(row => row.page <= page);
  return all.filter((row, at) => {
    if (tab === 'hizb' && at % 4 && row !== current && row.page !== page) return false;
    return !term || (/^\d+$/.test(number) ? row.number === Number(number) : westernDigits(row.label).includes(term) || surahName(Number(row.key.split(':')[0])).replace(/[ً-ٟ]/g, '').includes(term));
  });
}
