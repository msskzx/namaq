import { describe, expect, it } from 'vitest';
import surahRows from '@shared/data/quran/surahs.json';
import { AYAH_INDEX, AYAH_ORDER } from './ayahOrder';

describe('swiping between ayat on the ayah page (owner 2026-12-12)', () => {
  it('holds every ayah once, from the Fatiha to an-Nas', () => {
    expect(AYAH_ORDER.length).toBe(surahRows.reduce((sum, row) => sum + row.numberOfAyat, 0));
    expect(new Set(AYAH_ORDER).size).toBe(AYAH_ORDER.length);
    expect(AYAH_ORDER[0]).toBe('1:1');
  });

  it('goes on from a surah\'s last ayah to the next surah\'s first', () => {
    for (const row of surahRows) {
      const last = AYAH_INDEX.get(`${row.number}:${row.numberOfAyat}`)!;
      expect(AYAH_ORDER[last + 1]).toBe(row.number === surahRows.length ? undefined : `${row.number + 1}:1`);
    }
  });
});
