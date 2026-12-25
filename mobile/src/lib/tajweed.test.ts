import { expect, it } from 'vitest';
import { SURAHS, surahAyat } from '@shared/quran/ayatList';
import { lettersOf } from '@shared/quran/quranText/letters';
import { tajweedOf, tajweedParts } from '@shared/quran/tajweed';
import { ayahMushafWords } from './mushaf';

const coloured = (ayah: string, at: number) =>
  tajweedParts(ayahMushafWords(ayah)[at], tajweedOf(ayah)[at]).flatMap(({ text, rule }) => (rule ? [`${text[0]} ${rule}`] : []));

it('has one mark for every letter of every word on the page, and colouring a word never changes it', () => {
  const wrong = SURAHS.flatMap(surah => surahAyat(surah.number).map(ayah => ayah.key)).filter(ayah => {
    const words = ayahMushafWords(ayah);
    const marks = tajweedOf(ayah);
    return !words.length || marks.length !== words.length
      || words.some((word, at) => lettersOf(word).length !== marks[at].length || tajweedParts(word, marks[at]).map(part => part.text).join('') !== word);
  });
  expect(wrong).toEqual([]);
});

it('colours the letter the rule falls on', () => {
  expect(coloured('1:7', 8), 'ٱلضَّآلِّينَ').toEqual(['ٱ silent', 'ا lazim', 'ي pausal']);
  expect(coloured('2:256', 4), 'قَد before تَّبَيَّنَ').toEqual(['د silent']);
  expect(coloured('42:47', 14), 'مِّن before مَّلۡجَإٖ').toEqual(['م ghunnah', 'ن silent']);
  expect(coloured('42:47', 18), 'لَكُم before مِّن').toEqual([]);
  expect(coloured('42:47', 19), 'مِّن before نَّكِيرٖ').toEqual(['م ghunnah']);
  expect(coloured('2:10', 5), 'مَرَضٗا before وَلَهُم').toEqual([]);
  expect(coloured('2:10', 6), 'وَلَهُم after مَرَضٗا').toEqual(['و ghunnah']);
  expect(coloured('6:143', 9), 'ءَآلذَّكَرَيۡنِ').toEqual(['ا lazim', 'ل silent']);
});
