import { describe, expect, it } from 'vitest';
import { nodeGraphDb } from '../../scripts/graph/nodeGraphDb';
import { phoneDb } from '../../scripts/graph/openContent';
import { ayatFound, SURAHS, surahAyat, surahAyatFound, typedAyah } from './ayatList';

const db = nodeGraphDb(phoneDb);

describe('the ayat list', () => {
  it('lists every ayah of every surah once, in order, so each ayah page is reachable', () => {
    for (const surah of SURAHS) {
      const keys = surahAyat(surah.number).map(ayah => ayah.key);
      expect(keys).toEqual(Array.from({ length: surah.numberOfAyat }, (_, at) => `${surah.number}:${at + 1}`));
    }
  });

  it('reads a typed surah and ayah number as that ayah', async () => {
    expect(typedAyah('البقرة ٣٦')).toBe('2:36');
    expect(typedAyah('2:255')).toBe('2:255');
    expect(typedAyah('الفاتحة 8')).toBeNull();
    expect(typedAyah('سورة ٢')).toBeNull();
    expect(typedAyah('سورة ٢ ٣')).toBe('2:3');
    expect(typedAyah('البقرة۳۶')).toBe('2:36');
    expect(typedAyah('ال ٥')).toBeNull();
    expect(typedAyah('ق ١')).toBe('50:1');
    expect((await ayatFound(db, 'يو')).surahs.length).toBeGreaterThan(1);
    expect((await ayatFound(db, 'سورة ٢')).surahs.map(surah => surah.number)).toEqual([2]);
    expect((await ayatFound(db, 'البقرة ٣٦')).ayat[0]).toBe('2:36');
  });

  it('only treats complete addresses as verse requests', () => {
    for (const query of ['سُورَة ٢', 'سورة سورة ١', "سورة'سورة ١", 'سورة-سورة ٢', 'النس ٢', 'البقرة ٢٥٥ - ٢٥٧', 'البقرة ٢٥٥:١', 'آل ٢', '2::255']) {
      expect(typedAyah(query), query).toBeNull();
    }
    for (const surah of SURAHS) {
      expect(typedAyah(surah.name + ' ١')).toBe(surah.number + ':1');
      if (surah.nameTransliterated) expect(typedAyah(surah.nameTransliterated + ' 1')).toBe(surah.number + ':1');
    }
  });

  it('finds ayat by their words, and only inside the surah when searching a surah', async () => {
    expect((await ayatFound(db, 'الحمد لله رب العالمين')).ayat).toContain('1:2');
    const inBaqara = await surahAyatFound(db, 2, 'الذين آمنوا');
    expect(inBaqara).toContain('2:62');
    expect(inBaqara.every(key => key.startsWith('2:'))).toBe(true);
    expect(await surahAyatFound(db, 2, '٣٦')).toEqual(['2:36']);
    expect(await surahAyatFound(db, 2, 'البقرة ٣٦')).toEqual(['2:36']);
  });
});
