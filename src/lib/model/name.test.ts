import { describe, expect, it } from 'vitest';
import { joinName, nameFromMention } from './name';

describe('joinName', () => {
  it('drops the alif of ابْنِ and the sukun on its ba when the part continues a lineage', () => {
    expect(joinName(['العَوَّامِ', 'ابْنِ قُصَيِّ بنِ كِلاَبِ'])).toBe(
      'العَوَّامِ بنِ قُصَيِّ بنِ كِلاَبِ',
    );
  });

  it('leaves the first part as the book prints it, and parts that do not start with ابن', () => {
    expect(joinName(['ابْنُ عَبَّاسٍ'])).toBe('ابْنُ عَبَّاسٍ');
    expect(joinName(['عَبْدُ اللهِ', 'ابْنُ عُمَرَ'])).toBe('عَبْدُ اللهِ بنُ عُمَرَ');
    expect(joinName(['أَبُو بَكْرٍ', 'الصِّدِّيقُ'])).toBe('أَبُو بَكْرٍ الصِّدِّيقُ');
  });

  it('also handles an alif carrying a vowel', () => {
    expect(joinName(['عَبْدُ اللهِ', 'اِبْنُ عُمَرَ'])).toBe('عَبْدُ اللهِ بنُ عُمَرَ');
  });

  it('handles alif wasla, a three-part lineage, and empty parts', () => {
    expect(joinName(['عَبْدُ اللهِ', 'ٱبْنِ عُمَرَ'])).toBe('عَبْدُ اللهِ بنِ عُمَرَ');
    expect(joinName(['أَ', 'ابْنِ بَ', 'ابْنِ جَ'])).toBe('أَ بنِ بَ بنِ جَ');
    expect(joinName([])).toBe('');
    expect(joinName(['', 'ابْنِ بَ'])).toBe(' بنِ بَ');
  });

  it('keeps the alif after punctuation, where the lineage has broken off', () => {
    expect(joinName(['فُلاَنٌ،', 'ابْنُ عَمِّ النَّبِيِّ'])).toBe(
      'فُلاَنٌ، ابْنُ عَمِّ النَّبِيِّ',
    );
  });

  it('does not touch words that merely start with the same letters', () => {
    expect(joinName(['فُلاَنٌ', 'ابْنَةُ فُلاَنٍ'])).toBe('فُلاَنٌ ابْنَةُ فُلاَنٍ');
  });
});

describe('nameFromMention', () => {
  it('reads a name in the nominative, since a case ending is not another word (owner, 2026-12-08)', () => {
    expect(nameFromMention('أَبِي سَعِيْدٍ الأَحْوَلِ', 'abu-saeed-al-ahwal-ibn-aqil')).toBe('أبو سعيد الأحول');
    expect(nameFromMention('عَوْناً', 'awn-ibn-jaafar')).toBe('عون');
    expect(nameFromMention('عاصما', 'asim-ibn-umar')).toBe('عاصم');
    expect(nameFromMention('عَمْراً', 'amr-ibn-x')).toBe('عمرو');
    expect(nameFromMention('عَاصِماً بنَ عُمَرَ', 'asim-ibn-umar')).toBe('عاصم بن عمر');
    expect(nameFromMention('زَكَرِيَّا بنَ يَحْيَى', 'zakariyya-ibn-yahya')).toBe('زكريا بن يحيى');
  });

  it("leaves out a list's «و», but keeps a name that opens with it", () => {
    expect(nameFromMention('وَحَمْزَةُ', 'hamzah-ibn-abi-usayd')).toBe('حمزة');
    expect(nameFromMention('وَهْبٍ', 'wahb-al-khawlani')).toBe('وهب');
    expect(nameFromMention('وَوَهْبٌ', 'wahb-al-khawlani')).toBe('وهب');
    expect(nameFromMention('وَاثِلَةَ بنِ عَبْدِ اللهِ', 'wathilah-ibn-abdullah-al-laythi')).toBe('واثلة بن عبد الله');
    expect(nameFromMention('وَالوَلِيْدُ', 'walid-ibn-utbah')).toBe('الوليد');
  });
});
