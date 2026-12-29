import { printedPages } from './quranData';
import { describe, expect, it } from 'vitest';
import { ayahSlice, pageOpening, pageTop, pageEnd, rangeSlice } from './ayahSlice';
import { pageGroups, type MushafPage } from './readerPage';

const page293 = printedPages()[292];
const page294 = printedPages()[293];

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

describe('a page\'s opening rows', () => {
  it('are always the same number of rows, without the surah\'s name band', () => {
    const line = { line: [] };
    expect(pageOpening([line, line, line, line], 3)).toEqual({ from: 0, to: 2 });
    expect(pageOpening([{ surah: 73 }, { basmala: true }, line, line, line], 3)).toEqual({ from: 1, to: 3 });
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
