import { describe, expect, it } from 'vitest';
import { askedWords, matchedWords, wordForms, wordsOf } from './words';

const marked = (printed: string, query: string) => matchedWords(printed, query).map(({ from, to }) => printed.slice(from, to));

describe('wordsOf', () => {
  it('keeps one word for each printed word, whatever its harakat and signs', () => {
    expect(wordsOf('«إِنَّمَا الأَعْمَالُ بِالنِّيَّةِ»، (١)')).toEqual(['انما', 'الاعمال', 'بالنيه', '١']);
  });
});

describe('wordForms', () => {
  it.each([
    ['الصلاه', ['صلاه']],
    ['وبالصلاه', ['بالصلاه', 'صلاه']],
    ['للصلاه', ['صلاه']],
    ['والصلاه', ['الصلاه', 'صلاه']],
    ['لرجل', ['رجل']],
    ['فقال', ['قال']],
    ['للذين', ['الذين']],
    ['والذي', ['الذي']],
  ])('finds %s under the word it was joined to', (word, forms) => {
    expect(wordForms(word)).toEqual(forms);
  });

  it.each(['الله', 'اللهم', 'الذي', 'بلال', 'واحد', 'وضوء', 'علي', 'عليه', 'كتاب'])('leaves %s whole', word => {
    expect(wordForms(word)).toEqual([]);
  });

  it.each(['والله', 'بالله', 'لله', 'ولله', 'تالله'])('finds %s under the name of Allah', word => {
    expect(wordForms(word)).toEqual(['الله']);
  });
});

describe('askedWords', () => {
  it('takes only the last word as still being typed', () => {
    expect(askedWords('إنما الأعم')).toEqual([
      { word: 'انما', forms: ['انما'], begun: false },
      { word: 'الاعم', forms: ['الاعم', 'اعم'], begun: true },
    ]);
  });

  it('waits for a second letter', () => {
    expect(askedWords('ص')).toEqual([]);
    expect(askedWords('جعل ا').map(({ word }) => word)).toEqual(['جعل']);
  });
});

describe('matchedWords', () => {
  it('marks the printed word with its harakat, under any joined letter', () => {
    expect(marked('ثُمَّ أَقَامَ الصَّلَاةَ، وَأَمَرَ بِالصَّلَاةِ', 'صلاة')).toEqual(['الصَّلَاةَ', 'بِالصَّلَاةِ']);
  });

  it('marks only the words in the typed order when they stand together', () => {
    expect(marked('قَالَ اللَّهُ: جَعَلَ اللَّهُ الرَّحْمَةَ', 'جعل الله الرحمة')).toEqual(['جَعَلَ', 'اللَّهُ', 'الرَّحْمَةَ']);
  });

  it('marks each word where it stands when they are apart', () => {
    expect(marked('الرَّحْمَةُ مِمَّا جَعَلَ', 'جعل الرحمة')).toEqual(['الرَّحْمَةُ', 'جَعَلَ']);
  });

  it('does not mark a word found inside another', () => {
    expect(marked('كِتَابٌ', 'تاب')).toEqual([]);
  });
});
