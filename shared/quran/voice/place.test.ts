import { expect, it } from 'vitest';
import { printedPages } from '../quranData';
import { ayahWordsOf, wordsOnly } from '../quranText/ayahWords';
import { findPlace, soundBook, soundLetters } from './place';

const ayat = Object.entries(ayahWordsOf(printedPages())).map(([key, words]) => ({ key, words: wordsOnly(words) }));
const book = soundBook(ayat);
const LETTERS_SAID = 90;
const EVERY = 23;
const MISHEARD = 9;

it('finds an ayah from what follows its start, also when one letter in nine is misheard', () => {
  const missed = ayat.flatMap(({ key }, index) => {
    if (index % EVERY) return [];
    const said = soundLetters(ayat.slice(index, index + 30).flatMap(({ words }) => words)).slice(0, LETTERS_SAID);
    const heard = [...said].map((letter, at) => (at % MISHEARD === 4 ? (letter === 'ب' ? 'س' : 'ب') : letter)).join('');
    const { found } = findPlace(book, heard, []);
    return found?.key === key ? [] : [key];
  });
  expect(missed).toEqual([]);
});

it('loses no word of the ayah to a misheard basmala when only the isti\'adha came before it', () => {
  const istiadha = ['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'];
  const late = ayat.flatMap(({ key }, index) => {
    if (index % EVERY || key === '1:1') return [];
    const said = soundLetters(ayat.slice(index, index + 30).flatMap(({ words }) => words)).slice(0, LETTERS_SAID);
    const { found } = findPlace(book, soundLetters(istiadha) + said, [istiadha, ayat[0].words]);
    return found?.key === key ? [] : [`${key} ${found?.key}`];
  });
  expect(late).toEqual([]);
});

it('goes nowhere while what was said fits several ayat', () => {
  expect(findPlace(book, soundLetters(['فَبِأَيِّ', 'ءَالَآءِ', 'رَبِّكُمَا', 'تُكَذِّبَانِ']), []).found).toBeNull();
});

it('needs only the opening letters of a surah when no other ayah starts with them', () => {
  const placeOf = (word: string) => findPlace(book, soundLetters([word]), []).found?.key;
  expect(placeOf('عٓسٓقٓ')).toBe('42:2');
  expect(placeOf('كٓهيعٓصٓ')).toBe('19:1');
  expect(placeOf('الٓمٓ')).toBeUndefined();
});

it('takes the name of a surah for a name, and still finds the surah that opens with that word', () => {
  const leads = [['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'], ayat[0].words];
  const placeOf = (heard: string) => findPlace(book, heard, leads).found?.key;
  const AN_NISA = 'سرتنسء';
  for (let until = 1; until <= AN_NISA.length; until++) expect(placeOf(AN_NISA.slice(0, until))).toBeUndefined();
  expect(placeOf(AN_NISA + soundLetters(ayat.find(({ key }) => key === '4:1')!.words))).toBe('4:1');
  const ayahSaid = (key: string) => soundLetters(ayat.find(ayah => ayah.key === key)!.words);
  expect(placeOf(`صلتلقمر${ayahSaid('54:1')}`)).toBe('54:1');
  for (const key of ['1:7', '24:1', '53:8']) expect(placeOf(ayahSaid(key))).toBe(key);
});
