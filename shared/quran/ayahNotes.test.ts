import { describe, expect, it } from 'vitest';
import itqan from '../data/quran/itqanBalagha';
import surahs from '../data/quran/surahs.json';
import { allAyat, balaghaNote, itqanSureAyat, withoutOpeningQuote } from './ayahNotes';
import { sadiPassages, singleAyahPassages, tafsirSadiOf } from './tafsirSadiData';
import { qiraatAyat, qiraatOf } from './qiraatData';
import { itqanAt } from './itqanBalagha';

const everyAyah = allAyat(surahs.map(surah => surah.numberOfAyat));

describe('ayah notes', () => {
  it('lists every ayah with a passage of its own, explained alone, and no other', () => {
    const keys = singleAyahPassages();
    const alone = everyAyah.filter(key => {
      const { from, to } = tafsirSadiOf(key)!;
      return from === to && sadiPassages(key).length === 1;
    });
    expect(keys.length).toBeGreaterThan(0);
    expect([...keys].sort()).toEqual(alone.sort());
    expect(keys).not.toContain('2:219');
  });

  it('drops the quote a passage opens with, and only that', () => {
    expect(withoutOpeningQuote('﴿إِنْ يَنْصُرْكُمُ اللَّهُ﴾.\nأي: إن يمددكم ﴿فلا غالب لكم﴾')).toBe('أي: إن يمددكم ﴿فلا غالب لكم﴾');
    expect(withoutOpeningQuote('أي: ﴿فلا﴾')).toBe('أي: ﴿فلا﴾');
  });

  it('keeps every balagha ayah al-Suyuti surely names, and no other', () => {
    const keys = itqanSureAyat(itqan);
    expect(keys.length).toBeGreaterThan(0);
    expect([...keys].sort()).toEqual(everyAyah.filter(key => itqanAt(itqan, key).some(paragraph => paragraph.places === 1)).sort());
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
    expect(everyAyah).toHaveLength(6236);
  });
});
