import { describe, expect, it } from 'vitest';
import itqan from '../data/quran/itqanBalagha';
import surahs from '../data/quran/surahs.json';
import { allAyat, balaghaNote, itqanSureAyat, withoutOpeningQuote } from './ayahNotes';
import { singleAyahPassages, tafsirSadiOf } from './tafsirSadiData';
import { qiraatAyat, qiraatOf } from './qiraatData';
import { itqanAt } from './itqanBalagha';

describe('ayah notes', () => {
  it('lists the ayat with a passage of their own, each explained alone', () => {
    const keys = singleAyahPassages();
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) { const passage = tafsirSadiOf(key)!; expect([passage.from, passage.to]).toEqual([Number(key.split(':')[1]), Number(key.split(':')[1])]); }
    expect(keys).not.toContain('2:219');
  });

  it('drops the quote a passage opens with, and only that', () => {
    expect(withoutOpeningQuote('﴿إِنْ يَنْصُرْكُمُ اللَّهُ﴾.\nأي: إن يمددكم ﴿فلا غالب لكم﴾')).toBe('أي: إن يمددكم ﴿فلا غالب لكم﴾');
    expect(withoutOpeningQuote('أي: ﴿فلا﴾')).toBe('أي: ﴿فلا﴾');
  });

  it('keeps only the balagha ayat al-Suyuti surely names', () => {
    const keys = itqanSureAyat(itqan);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(itqanAt(itqan, key).some(paragraph => paragraph.places === 1)).toBe(true);
  });

  it('shows the first paragraph surely on the ayah, under his heading or else the kind of device', () => {
    const key = itqanSureAyat(itqan)[0];
    const note = balaghaNote(itqanAt(itqan, key))!;
    const first = itqanAt(itqan, key).find(paragraph => paragraph.places === 1)!;
    expect(note).toEqual({ text: first.text, heading: first.heading || first.kind });
    expect(balaghaNote([])).toBeNull();
    expect(balaghaNote([{ ...first, places: 3 }])).toBeNull();
  });

  it('lists the readings ayat and every ayah', () => {
    expect(qiraatAyat().every(key => qiraatOf(key).length > 0)).toBe(true);
    expect(allAyat(surahs.map(surah => surah.numberOfAyat))).toHaveLength(6236);
  });
});
