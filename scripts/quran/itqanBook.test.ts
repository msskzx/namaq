import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import itqan from '../../shared/data/quran/itqanBalagha';
import { bookPagesOf, pageOfPrinted, pageOfSpot, skeletonOf, spotOnPage } from '../../shared/bookReader';
import { itqanInBook } from '../../shared/quran/itqanBalagha';
import { headedEntries, type ItqanBookData } from '../../shared/readerBooks';
import { pinnedJson } from '../inputs/pinned';
import type { TurathPage } from './itqanBalagha';
import { itqanChapters, itqanPages, type ItqanPage } from './itqanBook';
import { spellSigns } from './signs';

const data = JSON.parse(readFileSync(join(__dirname, '../../data/books/itqan.json'), 'utf8')) as ItqanBookData;
const entries = headedEntries(data);
const pages = bookPagesOf(entries, data.breaks);
const textOf = (part: number, page: number) => {
  const { slices } = pages.find(one => one.part === part && one.page === page)!;
  return slices.map(({ entry, from, to }) => entries[entry].text.slice(from, to)).join('').trim();
};
const letters = (text: string) => skeletonOf(text).letters;

describe('al-Itqan in the book reader', () => {
  it('turns its printed pages one after another through its four volumes, none missing and none twice', () => {
    expect(new Set(pages.map(page => page.part))).toEqual(new Set([1, 2, 3, 4]));
    pages.slice(1).forEach((page, i) => {
      const last = pages[i];
      if (page.part === last.part) expect(page.page).toBe(last.page + 1);
      else expect(page.part).toBe(last.part + 1);
    });
  });

  it("reads the page the copy files under 3/68 in its printed place, 3/168, where al-Suyuti's sentences run on", () => {
    expect(textOf(3, 167)).toMatch(/ووجه إفادته الحصر أن$/);
    expect(textOf(3, 168)).toMatch(/^الاستثناء المفرغ [^]* يُفِيدُ الحصر$/);
    expect(textOf(3, 169)).toMatch(/^لَأَفَادَهُ نَحْوُ/);
  });

  it('holds every character of the served pages, spaces aside, in order, less the seven pages served twice and the titles the host moved', () => {
    const { pages: served } = pinnedJson<{ pages: TurathPage[] }>('turath-11728');
    const printed = [...served.slice(7, 931), served[941], ...served.slice(931, 941), ...served.slice(942)];
    const words = printed.map(page => (page.text.split('\n...\n')[1] ?? page.text).replace(/<[^>]*>/g, ' ')).join('\n').replace('مقدمة المؤلف', '');
    const unspaced = (text: string) => text.replace(/\s/g, '');
    const shown = unspaced(entries.map(entry => entry.text).join('\n'));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown === unspaced(spellSigns(words.normalize('NFC')))).toBe(true);
  });

  it("names each chapter by al-Suyuti's own title, which opens its text; only the preface is named by the copy", () => {
    const [preface, ...kinds] = entries;
    expect(preface.text).not.toContain(preface.head);
    expect(kinds.length).toBeGreaterThan(0);
    for (const { head, text } of kinds) {
      expect(letters(head!)).toMatch(/^النوع/);
      expect(text.split('\n')[0]).toBe(head);
    }
  });

  it('opens at the paragraph itself from every balagha card that quotes it', () => {
    expect(itqan.entries.length).toBeGreaterThan(0);
    for (const [, , part, first, last, , text] of itqan.entries) {
      const { printed, words } = itqanInBook({ part, pages: [first, last], text });
      const page = pageOfPrinted(pages, ...(printed.split(':').map(Number) as [number, number]));
      const spot = spotOnPage(entries, pages, page, { words });
      expect(spot && pageOfSpot(pages, spot), `${printed} ${words}`).toBe(page);
      expect(letters(entries[spot!.entry].text.slice(spot!.at)).startsWith(letters(words)), `${printed} ${words}`).toBe(true);
    }
  });
});

describe('the copy of al-Itqan', () => {
  const page = (number: number, text: string): ItqanPage => ({ id: number, vol: '1', page: number, text, moved: [] });

  it('joins a sentence that runs over the page, and opens a new line after a full stop', () => {
    const { entries: [[, , text]] } = itqanChapters([page(1, '<span data-type="title" id=toc-1>النوع الأول</span>\nقال'), page(2, 'السيوطي.'), page(3, 'وقال')]);
    expect(text).toBe('النوع الأول\nقال السيوطي.\nوقال');
  });

  it('stops the build when a page is out of its place', () => {
    const { pages: served } = pinnedJson<{ pages: TurathPage[] }>('turath-11728');
    expect(() => itqanPages(served.map((one, i) => (i === 500 ? { ...one, page: one.page + 1 } : one)))).toThrow(/follows/);
  });
});
