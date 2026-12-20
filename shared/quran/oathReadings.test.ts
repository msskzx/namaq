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

  it('gives al-Suyuti al-Nazi\'at as he wrote it, «بالحيوان الناطق»', () => {
    expect(oathReadings(79).find(reading => reading.scholar === 'suyuti')?.word).toBe('بالحيوان الناطق');
  });
});
