import { describe, expect, it } from 'vitest';
import { paragraphAt, printedPlace, splitParagraph, bookPagesOf, entryOfAyah, pageOfSpot, paragraphsOf, runsIn, searchBook, spotOnPage, aimWords, type BookEntry, type PageBreak } from './bookReader';
import { sadiText } from './quran/quranData';
import breaks from './data/quran/bookPages.json';

const entries: BookEntry[] = [
  { surah: 1, from: 1, to: 7, text: 'أول الكلام.\nثاني ﴿الْحَمْدُ لِلَّهِ رَبِّ﴾ ثم' },
  { surah: 2, from: 1, to: 5, text: 'تقدم الكلام.\nوقوله ﴿ذَلِكَ الْكِتَابُ﴾ أي هذا الكتاب' },
];
const quote = entries[0].text.indexOf('رَبِّ');
const marks: PageBreak[] = [[0, 0, 1, 1], [0, quote, 1, 2], [1, 0, 1, 3]];

describe('book pages', () => {
  const pages = bookPagesOf(entries, marks);
  it('runs each page from its start to the next page', () => {
    expect(pages.map(p => p.page)).toEqual([1, 2, 3]);
    expect(pages[0].slices).toEqual([{ entry: 0, from: 0, to: quote }]);
    expect(pages[1].slices).toEqual([{ entry: 0, from: quote, to: entries[0].text.length }]);
    expect(pages[2].slices).toEqual([{ entry: 1, from: 0, to: entries[1].text.length }]);
  });

  it('finds the page that holds a place', () => {
    expect(pageOfSpot(pages, { entry: 0, at: 0 })).toBe(0);
    expect(pageOfSpot(pages, { entry: 0, at: quote + 2 })).toBe(1);
    expect(pageOfSpot(pages, { entry: 1, at: 5 })).toBe(2);
  });

  it('cites every page a shared paragraph runs over, whichever part of it was held', () => {
    for (const at of [quote, quote + 2]) expect(printedPlace('sadi', entries, pages, { entry: 0, at })).toMatchObject({ from: { page: 1 }, to: { page: 2 } });
  });

  it('carries a paragraph of the Siyar over the printed page when its sentence goes on, and not a verse or a finished one', () => {
    const lines = ['عن مسروق، عن', 'عبد الله، قال: لما رأى رسول الله.', 'وقال أبو جهل:', 'أدركوا عيركم.', 'فشركما ... لخيركما الفداء', 'عمارة بن غزية'];
    const text = lines.join('\n');
    const starts = lines.map((_, i) => lines.slice(0, i).join('\n').length + (i ? 1 : 0));
    const siyar: BookEntry[] = [{ surah: 1, from: 1, to: 1, text }];
    const printed = bookPagesOf(siyar, starts.map((at, i): PageBreak => [0, at, 1, i + 184]));
    const shared = starts.map(at => { const whole = paragraphAt('siyar', siyar, printed, { entry: 0, at }); return text.slice(whole.at, whole.end); });
    expect(shared).toEqual([`${lines[0]}\n${lines[1]}`, `${lines[0]}\n${lines[1]}`, `${lines[2]}\n${lines[3]}`, `${lines[2]}\n${lines[3]}`, ...lines.slice(4)]);
    expect(printedPlace('siyar', siyar, printed, { entry: 0, at: starts[1] })).toMatchObject({ from: { page: 184 }, to: { page: 185 } });
  });

  it('cuts a shared paragraph outside an ayah that fits in one picture, and between the ayat of a long quote', () => {
    const plain = 'كلمة '.repeat(12);
    const ayah = 'آية '.repeat(8).trim();
    const text = `${plain}﴿${ayah}﴾ ${plain}﴿${ayah} * ${ayah} * ${ayah}﴾ ${plain}`;
    for (const count of [2, 3, 4]) for (const { end } of splitParagraph(text, 0, text.length, count).slice(0, -1)) {
      const before = text.slice(0, end);
      expect(before.lastIndexOf('﴿') < before.lastIndexOf('﴾') || !before.includes('﴿') || before.endsWith('* ')).toBe(true);
    }
  });

  it('shares a long paragraph over pictures with every letter, cut only between words', () => {
    const longest = sadiText().flatMap(entry => entry.text.split('\n')).sort((a, b) => b.length - a.length).slice(0, 20);
    for (const text of longest) for (const count of [2, 3, 7]) {
      const parts = splitParagraph(text, 0, text.length, count).map(({ at, end }) => text.slice(at, end));
      expect(parts).toHaveLength(count);
      expect(parts.join('')).toBe(text);
      for (const part of parts.slice(0, -1)) expect(part.endsWith(' ')).toBe(true);
    }
  });

  it('keeps a quote cut by a page break a quote on the next page', () => {
    expect(runsIn(entries[0].text, quote, entries[0].text.length)).toEqual([{ text: 'رَبِّ﴾', quran: true }, { text: ' ثم', quran: false }]);
  });

  it('splits a slice into paragraphs with their starts', () => {
    const text = entries[1].text;
    expect(paragraphsOf(text, { entry: 1, from: 0, to: text.length }).map(p => text.slice(p.at, p.end))).toEqual(['تقدم الكلام.', 'وقوله ﴿ذَلِكَ الْكِتَابُ﴾ أي هذا الكتاب']);
  });

  it('finds the passage on an ayah', () => {
    expect(entryOfAyah(entries, 2, 3)).toBe(1);
    expect(entryOfAyah(entries, 1, 7)).toBe(0);
  });

  it('finds the passage on an ayah where the book goes back in ayah order', () => {
    const backwards: BookEntry[] = [{ surah: 3, from: 39, to: 39, text: 'a' }, { surah: 3, from: 49, to: 49, text: 'b' }, { surah: 3, from: 41, to: 41, text: 'c' }];
    expect(entryOfAyah(backwards, 3, 41)).toBe(2);
    expect(entryOfAyah(backwards, 3, 45)).toBe(2);
  });

  it('searches past vowel marks and alif and ta marbuta forms, in page order', () => {
    const { hits } = searchBook(entries, pages, 'الكتاب');
    expect(hits.map(hit => [hit.page, hit.entry])).toEqual([[2, 1], [2, 1]]);
    expect(searchBook(entries, pages, 'الحمد لله').hits[0].match).toBe('الْحَمْدُ لِلَّهِ');
    expect(searchBook(entries, pages, 'ا').hits).toEqual([]);
  });
});

describe('the passage a link points to on a printed page', () => {
  const lives: BookEntry[] = [
    { surah: 0, from: 0, to: 0, head: '١١٣ - فلان', text: 'فلان بن فلان.\nوقال أبو الغادية: كذا' },
    { surah: 0, from: 0, to: 0, head: '١١٤ - أبو الغادية', text: 'أبو الغادية الصحابي.\nقال الذهبي: له صحبة،\nوشهد بيعة الرضوان.' },
  ];
  const second = lives[1].text.indexOf('له');
  const pages = bookPagesOf(lives, [[0, 0, 5, 543], [1, 0, 5, 544], [1, second, 5, 545]]);

  it('opens a biography at its own head, not at the name met earlier on the page', () => {
    const page = pages.findIndex(p => p.page === 543);
    expect(spotOnPage(lives, pages, page, { head: '١١٤ - ' })).toBeNull();
    expect(spotOnPage(lives, pages, page + 1, { head: '١١٤ - ' })).toEqual({ entry: 1, at: 0 });
  });

  it('finds quoted words past vowel marks and punctuation, at the start of their paragraph', () => {
    const page = pages.findIndex(p => p.page === 544);
    const paragraph = lives[1].text.indexOf('قال الذهبي');
    expect(spotOnPage(lives, pages, page, { words: 'لَهُ صُحْبَةٌ، وَشَهِدَ' })).toEqual({ entry: 1, at: paragraph });
  });

  it('finds words that a page break cuts, on the page the link names', () => {
    const page = pages.findIndex(p => p.page === 544);
    expect(pageOfSpot(pages, spotOnPage(lives, pages, page, { words: 'قال الذهبي له صحبة' })!)).toBe(page);
  });

  it('finds quoted words that carry ayah numbers the book itself does not print', () => {
    const page = pages.findIndex(p => p.page === 545);
    expect(spotOnPage(lives, pages, page, { words: 'وشهد بيعة و٤ ١٨ الرضوان' })).toEqual({ entry: 1, at: lives[1].text.indexOf('وشهد') });
  });

  it('keeps of a long quote only the opening a link needs to find it', () => {
    const long = `${lives[1].text.replace(/\n/g, ' ')} `.repeat(20);
    const page = pages.findIndex(p => p.page === 544);
    expect(aimWords(long).length).toBeLessThan(long.length / 10);
    expect(spotOnPage(lives, pages, page, { words: aimWords(long) })).toEqual(spotOnPage(lives, pages, page, { words: long }));
  });

  it('finds nothing for words the page does not hold', () => {
    expect(spotOnPage(lives, pages, 0, { words: 'بيعة الرضوان' })).toBeNull();
  });
});

describe("al-Sa'di's printed pages", () => {
  const book = sadiText();
  const pages = bookPagesOf(book, breaks.sadi as PageBreak[]);
  it('runs its printed pages in order, each starting at a word', () => {
    expect(pages.length).toBeGreaterThan(0);
    for (let i = 1; i < pages.length; i++) expect(pages[i].page).toBeGreaterThan(pages[i - 1].page);
    for (const [entry, at] of breaks.sadi) expect(at === 0 || /\s/.test(book[entry].text[at - 1])).toBe(true);
  });
  it('opens al-Baqara on page 40, as printed', () => {
    expect(pages[pageOfSpot(pages, { entry: entryOfAyah(book, 2, 1), at: 0 })].page).toBe(40);
  });
});
