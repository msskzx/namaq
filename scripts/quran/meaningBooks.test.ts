import { describe, expect, it } from 'vitest';
import '../graph/evaluation/openPhone';
import stored from '../../shared/data/quran/meaningBooks.json';
import mufradat from '../../shared/data/quran/mufradat';
import { bookPagesOf, entryOfAyah, opensPassage, pageOfSpot, type BookEntry } from '../../shared/bookReader';
import type { MeaningBooks } from '../../shared/quran/meaningBooks';
import { wordBook } from '../../shared/quran/wordBooks';
import { gharibData } from '../../shared/quran/quranData';
import { normalizeWord, plainName } from '../../shared/quran/normalize';
import { surahName } from '../../shared/quran/surahNames';
import { pinnedJson } from '../inputs/pinned';
import { authorText, type TurathPage } from './gharib';
import { bookAround, gharibBook, mufradatBook } from './meaningBooks';

const books = stored as unknown as MeaningBooks;
const served = (name: string) => pinnedJson<{ pages: TurathPage[] }>(name).pages;
const gharib = wordBook('gharib').entries;
const articles = wordBook('mufradat').entries;
const letters = (text: string) => text.replace(/[^\p{L}\p{M}]/gu, '');
const whole = (entries: BookEntry[]) => letters(entries.map(entry => entry.text).join(''));
const printed = (pages: TurathPage[]) => letters(pages.map(page => authorText(page.text)).join('\n'));

describe('the two books of word meanings in the reader', () => {
  it('are the ones the pinned copies give around the entries the phone holds', () => {
    expect(gharibBook(served('turath-3259'), gharibData())).toEqual(books.gharib);
    expect(mufradatBook(served('turath-23636'), mufradat)).toEqual(books.mufradat);
  });

  it("hold every letter and vowel mark of the authors' text, in order", () => {
    expect(whole(gharib) === printed(served('turath-3259'))).toBe(true);
    const own = served('turath-23636').filter(({ page }) => page >= 53 && page <= 895);
    expect(whole(articles) === printed(own)).toBe(true);
  });

  it('start each printed page with the words that open it in the copy', () => {
    for (const [name, entries, breaks] of [['turath-3259', gharib, books.gharib.breaks], ['turath-23636', articles, books.mufradat.breaks]] as const) {
      const opens = new Map<number, string>();
      for (const page of served(name)) if (!opens.has(page.page)) opens.set(page.page, printed([page]).slice(0, 20));
      const wrong = breaks.filter(([entry, at, , page]) => {
        const shown = letters(entries.slice(entry, entry + 12).map((one, i) => (i ? one.text : one.text.slice(at))).join(''));
        return page !== 284 && !shown.startsWith(opens.get(page)!);
      });
      expect(wrong, name).toEqual([]);
    }
  });

  it("name each surah once, over the book's own title for it", () => {
    const OTHER_NAMES: Record<string, number> = { الحمد: 1, 'بني إسرائيل': 17, المؤمن: 40, الدهر: 76, الانشراح: 94, اللهب: 111 };
    const plain = (text: string) => normalizeWord(plainName(text));
    const numbers = new Map(Array.from({ length: 114 }, (_, i) => [plain(surahName(i + 1)), i + 1] as const));
    for (const [name, surah] of Object.entries(OTHER_NAMES)) numbers.set(plain(name), surah);
    const heads = gharib.filter((entry, i) => entry.surah > 0 && opensPassage('gharib', entry, gharib[i - 1]));
    expect(heads.map(entry => entry.surah)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1).filter(surah => surah !== 109 && surah !== 110));
    expect(heads.map(entry => numbers.get(plain(entry.text.split('\n')[0].replace(/^\S+\s/, ''))))).toEqual(heads.map(entry => entry.surah));
  });

  it('close Ibn Qutaybah with his last line, out of the ayah brackets', () => {
    expect(gharib.at(-1)!.text).toMatch(/\{تم الكتاب بحمد الله تعالى\}$/);
  });

  it('open at the words on an ayah', () => {
    const pages = bookPagesOf(gharib, books.gharib.breaks);
    const at = entryOfAyah(gharib, 2, 7);
    expect(gharib[at].text).toMatch(/^٧- ﴿خَتَمَ اللَّهُ/);
    expect(pages[pageOfSpot(pages, { entry: at, at: 0 })].page).toBe(40);
  });
});

describe('a book laid around the entries the app holds', () => {
  const page = (number: number, text: string): TurathPage => ({ vol: '1', page: number, text });
  const extra = ({ open }: { open: boolean }) => (open ? 'joined' as const : { surah: 0, ayah: 0, head: '' });

  it('keeps what the app leaves out, and joins its sentence over the page', () => {
    expect(bookAround([page(1, 'مقدمة'), page(2, 'الكتاب.\nأول'), page(4, 'ثان')], ['أول\nثان'], extra))
      .toEqual({ added: [[0, 0, 0, '', 'مقدمة الكتاب.']], breaks: [[0, 0, 1, 1], [0, 6, 1, 2], [1, 4, 1, 4]] });
  });

  it('stops the build when an entry is not on the pages, or a page is out of its place', () => {
    expect(() => bookAround([page(1, 'أول')], ['أول', 'ثان'], extra)).toThrow(/lose the entries/);
    expect(() => bookAround([page(2, 'أول'), page(1, 'ثان')], ['أول', 'ثان'], extra)).toThrow(/follows/);
  });
});
