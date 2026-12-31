import { expect, it } from 'vitest';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { tafsirRuns } from '@shared/quran/tafsirSadi';
import { bookQuoteKey } from './ayahSearch';

it('resolves each quotation independently, leaving repeated and incomplete wording unlinked', () => {
  const quotes = tafsirRuns(tafsirSadiOf('2:6')!.text).filter(run => run.quran);
  const key = (start: string) => bookQuoteKey(quotes.find(run => run.text.startsWith(start))!.text);
  expect(key('﴿وَنُقَلِّبُ')).toBe('6:110');
  expect(key('﴿خَتَمَ')).toBe('2:7');
  expect(bookQuoteKey('﴿الكوثر﴾')).toBe('108:1');
  expect(bookQuoteKey('﴿نَارٌ حَامِيَةٌ﴾')).toBe('101:11');
  expect(bookQuoteKey('﴿وَالَّذِينَ سَعَوْا فِي﴾')).toBeUndefined();
  expect(key('﴿وَلَهُمْ')).toBeUndefined();
  expect(bookQuoteKey('﴿وَنُقَلِّبُ أَفْئِدَتَهُمْ')).toBeUndefined();
});
