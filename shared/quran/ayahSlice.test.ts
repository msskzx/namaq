import { describe, expect, it } from 'vitest';
import { ayahSlice, pageTop, pageEnd, rangeSlice, surahJoin } from './ayahSlice';
import { pageGroups, type MushafPage } from './readerPage';
import page293 from '../data/quran/mushaf/293.json';
import page294 from '../data/quran/mushaf/294.json';

const slice = (data: MushafPage, key: string, top?: number) => ayahSlice(pageGroups(data.items, top), data.items, key);

describe('the rows that show an ayah with what comes before it', () => {
  it('shows two lines of the ayah before, then every line of the ayah', () => {
    expect(slice(page294 as MushafPage, '18:10', 18)).toEqual({ from: 4, to: 7, before: false });
  });

  it('starts where the ayah before starts when that is nearer', () => {
    expect(slice(page294 as MushafPage, '18:9', 18)).toEqual({ from: 4, to: 5, before: false });
  });

  it('shows a surah title and basmala above its first ayah', () => {
    expect(slice(page293 as MushafPage, '18:1', 17)).toEqual({ from: 9, to: 11, before: false });
  });

  it('says when the ayah before is on the previous page, whose last lines go above', () => {
    expect(slice(page294 as MushafPage, '18:5', 18)).toEqual({ from: 0, to: 1, before: true });
    expect(pageEnd((page293 as MushafPage).items)).toEqual({ from: 13, to: 14 });
  });

  it('finds no rows for an ayah not on the page', () => {
    expect(slice(page294 as MushafPage, '2:255', 18)).toBeNull();
  });
});

describe('a page\'s first rows', () => {
  it('are three ayah lines, with the titles among them', () => {
    const items = [{ title: 1 }, { line: 1 }, { line: 2 }, { line: 3 }, { line: 4 }] as never[];
    expect(pageTop(items)).toEqual({ from: 0, to: 3 });
    expect(pageTop([{ line: 1 }, { line: 2 }, { line: 3 }, { line: 4 }] as never[])).toEqual({ from: 0, to: 2 });
    expect(pageTop([{ title: 1 }, { line: 1 }] as never[])).toEqual({ from: 0, to: 1 });
  });
});

describe('the rows that hold a range of ayat', () => {
  it('takes the surah title and basmala when the range opens the surah', () => {
    expect(rangeSlice(pageGroups((page293 as MushafPage).items, 17), (page293 as MushafPage).items, '18:1', '18:4')).toEqual({ from: 9, to: 14 });
  });

  it('takes only the range\'s own lines on a later page', () => {
    const range = rangeSlice(pageGroups((page294 as MushafPage).items, 18), (page294 as MushafPage).items, '18:9', '18:10');
    expect(range).toEqual({ from: 4, to: 7 });
    expect(rangeSlice(pageGroups((page294 as MushafPage).items, 18), (page294 as MushafPage).items, '2:1', '2:5')).toBeNull();
  });
});

describe('the rows that show where one surah ends and the next begins', () => {
  const join = (data: MushafPage, surah: number, last: string | null, top?: number) => surahJoin(pageGroups(data.items, top), data.items, surah, last, 1);

  it('shows the whole last ayah of the surah before, the title, the basmala and the first ayah', () => {
    const rows = join(page293 as MushafPage, 18, '17:111', 17)!;
    const items = (page293 as MushafPage).items;
    expect(rows.before).toBe(false);
    expect(rows.after).toBe(false);
    expect(slice(page293 as MushafPage, '17:111', 17)!.to).toBeLessThan(rows.to);
    expect(rows.from).toBe(rangeSlice(pageGroups(items, 17), items, '17:111', '17:111')!.from);
    expect(items.slice(rows.from, rows.to + 1).some(item => 'surah' in item && item.surah === 18)).toBe(true);
    expect(rows.to).toBe(slice(page293 as MushafPage, '18:1', 17)!.to);
  });

  it('finds no join on a page where the surah does not begin', () => {
    expect(join(page294 as MushafPage, 18, '17:111', 18)).toBeNull();
  });
});

describe('the opening each surah shows', () => {
  it('names the last ayah of the opening for every surah, inside the surah', async () => {
    const { OPENING_ENDS } = await import('./surahOpenings');
    const surahs = (await import('../data/quran/surahs.json')).default as { number: number; numberOfAyat: number }[];
    expect(surahs.length).toBeGreaterThan(0);
    for (const row of surahs) {
      expect(OPENING_ENDS[row.number], `surah ${row.number}`).toBeGreaterThanOrEqual(1);
      expect(OPENING_ENDS[row.number], `surah ${row.number}`).toBeLessThanOrEqual(row.numberOfAyat);
    }
  });
});
