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
    const { found } = findPlace(book, heard, [], '');
    return found?.place.key === key && found.place.word === 0 ? [] : [key];
  });
  expect(missed).toEqual([]);
});

it('loses no word of the ayah to a misheard basmala when only the isti\'adha came before it', () => {
  const istiadha = ['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'];
  const late = ayat.flatMap(({ key }, index) => {
    if (index % EVERY || key === '1:1') return [];
    const said = soundLetters(ayat.slice(index, index + 30).flatMap(({ words }) => words)).slice(0, LETTERS_SAID);
    const { found } = findPlace(book, soundLetters(istiadha) + said, [istiadha, ayat[0].words], '');
    return found?.place.key === key && found.place.word === 0 ? [] : [`${key} ${found?.place.key}:${found?.place.word}`];
  });
  expect(late).toEqual([]);
});

it('goes nowhere while what was said fits several ayat', () => {
  expect(findPlace(book, soundLetters(['فَبِأَيِّ', 'ءَالَآءِ', 'رَبِّكُمَا', 'تُكَذِّبَانِ']), [], '').found).toBeNull();
});
