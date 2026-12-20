import { describe, expect, it } from 'vitest';
import { bookText } from '../bookText';
import { OATH_OPENINGS, OATH_SCHOLARS, oathGroups, oathReadings, readingPassages } from './oathReadings';

describe('oath readings', () => {
  it('gives every oath opening a reading from each scholar, and each word is his own words in his quote', () => {
    expect(OATH_OPENINGS.length).toBeGreaterThan(0);
    for (const surah of OATH_OPENINGS) {
      const readings = oathReadings(surah);
      expect(readings.map(reading => reading.scholar), String(surah)).toEqual(OATH_SCHOLARS.map(scholar => scholar.id));
      for (const reading of readings) {
        expect(reading.quotes.length).toBeGreaterThan(0);
        expect(readingPassages(reading).map(words => bookText(words.text))).toEqual(reading.quotes.map(quote => quote.text));
        if (reading.word) expect(reading.quotes.some(quote => quote.text.includes(reading.word!)), `${surah} ${reading.scholar}`).toBe(true);
      }
    }
  });

  it('puts each oath opening in exactly one group, whatever scholar groups them, and no grouping keeps mushaf order', () => {
    for (const by of [null, ...OATH_SCHOLARS.map(scholar => scholar.id)]) {
      const placed = oathGroups(by).flatMap(group => group.surahs);
      expect([...placed].sort((a, b) => a - b), String(by)).toEqual(OATH_OPENINGS);
    }
    expect(oathGroups(null)[0].surahs).toEqual(OATH_OPENINGS);
  });

  it("pairs al-Suyuti's word with the surah his own clause names beside it", () => {
    const named: Record<number, string> = { 37: 'الصافات', 51: 'الذاريات', 52: 'الطور', 53: 'النجم', 77: 'المرسلات', 79: 'النازعات', 85: 'البروج', 86: 'الطارق',
      89: 'الفجر', 91: 'الشمس', 92: 'الليل', 93: 'الضحى', 95: 'التين', 100: 'العاديات', 103: 'العصر' };
    expect(Object.keys(named).map(Number).sort((a, b) => a - b)).toEqual(OATH_OPENINGS);
    for (const surah of OATH_OPENINGS) {
      const reading = oathReadings(surah).find(each => each.scholar === 'suyuti')!;
      const clause = reading.quotes[0].text.split('،').find(part => part.includes(reading.word!));
      expect(clause, String(surah)).toContain(named[surah]);
    }
  });

  it('gives al-Suyuti al-Nazi\'at as he wrote it, «بالحيوان الناطق»', () => {
    expect(oathReadings(79).find(reading => reading.scholar === 'suyuti')?.word).toBe('بالحيوان الناطق');
  });
});
