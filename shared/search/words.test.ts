import { describe, expect, it } from 'vitest';
import { printedWords } from '../quran/normalize';
import { askedWords, matchedWords, wordForms } from './words';

const marked = (printed: string, query: string) => matchedWords(printed, query).map(({ from, to }) => printed.slice(from, to));

describe('printedWords', () => {
  it('keeps one word for each printed word, whatever its harakat and signs', () => {
    expect(printedWords('«إِنَّمَا الأَعْمَالُ بِالنِّيَّةِ»، (١)').map(({ word }) => word)).toEqual(['انما', 'الاعمال', 'بالنيه', '١']);
  });
});

const formsOf = (printed: string) => printedWords(printed).map(wordForms)[0];

describe('wordForms', () => {
  it.each([
    ['الصلاة', ['صلاه']],
    ['وبالصلاة', ['بالصلاه', 'صلاه']],
    ['وَالصَّلَاةِ', ['الصلاه', 'صلاه']],
    ['لِرَجُلٍ', ['رجل']],
    ['فقال', ['قال']],
    ['للذين', ['الذين']],
    ['والذي', ['الذي']],
    ['وَإِلَيْهِ', ['اليه']],
    ['الِاثْنَيْنِ', ['اثنين']],
    ['فَإِنَّ', ['ان']],
    ['بِمَا', ['ما']],
  ])('finds %s under the word it was joined to', (printed, forms) => {
    expect(formsOf(printed)).toEqual(forms);
  });

  it.each([
    ['لِلصَّلَاةِ', ['صلاه']],
    ['لِلْحَمَّامِ', ['حمام']],
    ['لِلَّيْلَةِ', ['ليله']],
    ['لِلَحْمٍ', ['لحم']],
    ['لليلة', ['يله', 'ليله']],
  ])('gives %s back the ل that its article dropped', (printed, forms) => {
    expect(formsOf(printed)).toEqual(forms);
  });

  it.each(['الله', 'اللهم', 'الذي', 'بلال', 'واحد', 'وضوء', 'علي', 'عليه', 'كتاب'])('leaves %s whole', printed => {
    expect(formsOf(printed)).toEqual([]);
  });

  it.each(['إليك', 'اليك', 'أَلْقَى', 'آلاف', 'والده', 'وَالِدَيْنِ', 'الْتَفَتَ'])('sees no article in %s', printed => {
    expect(formsOf(printed)).toEqual([]);
  });

  it.each(['فُلَانٌ', 'فُتِحَتْ', 'بَابِي', 'فِرَاسٌ', 'بَنَاتٌ', 'لَعْنَةُ', 'لَمَّا'])('sees from its vowel that the first letter of %s is its own', printed => {
    expect(formsOf(printed)).toEqual([]);
  });

  it.each([
    ['والله', ['الله']],
    ['بالله', ['الله']],
    ['لله', ['الله']],
    ['تالله', ['الله']],
    ['ولله', ['لله', 'الله']],
  ])('finds %s under the name of Allah', (printed, forms) => {
    expect(formsOf(printed)).toEqual(forms);
  });
});

describe('askedWords', () => {
  it('takes only the last word as still being typed', () => {
    expect(askedWords('إنما الأعم')).toEqual([
      { word: 'انما', forms: [{ form: 'انما', begun: false }], apart: [], begun: false },
      { word: 'الاعم', forms: [{ form: 'الاعم', begun: true }, { form: 'اعم', begun: true }], apart: [], begun: true },
    ]);
  });

  it('waits for a letter after the first, and after the article', () => {
    expect(askedWords('ص')).toEqual([]);
    expect(askedWords('ال')).toEqual([]);
    expect(askedWords('جعل ا').map(({ word }) => word)).toEqual(['جعل']);
  });
});

describe('matchedWords', () => {
  it('marks both words of a name typed as one, and only where they stand together', () => {
    expect(marked('قَالَ أَبُو بَكْرٍ لِعُمَرَ، وَبَكْرٌ أَبُو زَيْدٍ', 'ابوبكر')).toEqual(['أَبُو', 'بَكْرٍ']);
    expect(marked('قَالَ عَبْدُ اللَّهِ بْنُ عُمَرَ، وَعَبْدُ اللَّهِ قَالَ', 'عبدالله بن')).toEqual(['عَبْدُ', 'اللَّهِ', 'بْنُ']);
  });

  it('marks the printed word with its harakat, under any joined letter', () => {
    expect(marked('ثُمَّ أَقَامَ الصَّلَاةَ، وَأَمَرَ بِالصَّلَاةِ', 'صلاة')).toEqual(['الصَّلَاةَ', 'بِالصَّلَاةِ']);
  });

  it('marks only the words in the typed order when they stand together', () => {
    expect(marked('قَالَ اللَّهُ: جَعَلَ اللَّهُ الرَّحْمَةَ', 'جعل الله الرحمة')).toEqual(['جَعَلَ', 'اللَّهُ', 'الرَّحْمَةَ']);
  });

  it('marks each word where it stands when they are apart', () => {
    expect(marked('الرَّحْمَةُ مِمَّا جَعَلَ', 'جعل الرحمة')).toEqual(['الرَّحْمَةُ', 'جَعَلَ']);
  });

  it('does not take the two letters left after an article for the beginning of a word', () => {
    expect(marked('عَنْ حُمَيْدٍ: لِلْحَجِّ وَالْحَجَّاجِ، حَجٌّ', 'الحج')).toEqual(['لِلْحَجِّ', 'وَالْحَجَّاجِ', 'حَجٌّ']);
    expect(marked('حَجَّاجُ بْنُ مِنْهَالٍ', 'الحج')).toEqual([]);
  });

  it('does not mark a word found inside another', () => {
    expect(marked('كِتَابٌ', 'تاب')).toEqual([]);
  });
});
