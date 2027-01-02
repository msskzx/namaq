import { describe, expect, it } from 'vitest';
import { JUZ_INDEX } from '@shared/quran/juzIndex';
import { pageOfAyah, PAGES } from './mushaf';
import { hizbAt, indexDivisions } from './readerIndex';

describe('the printed index', () => {
  it('takes every division to the page of its first ayah and every other hizb to its juz start', () => {
    const rows = indexDivisions('hizb', 1, '');
    expect(rows.filter(row => row.number % 2 === 1).map(row => row.key)).toEqual(JUZ_INDEX.map(row => `${row.surah}:${row.ayah}`));
    for (const row of [...rows, ...indexDivisions('page', 1, '')]) expect(pageOfAyah(row.key)).toBe(row.page);
    expect(indexDivisions('page', 1, '').at(-1)?.page).toBe(PAGES);
  });
  it('keeps the half-hizb distinct from its start and accepts both number forms', () => {
    expect(indexDivisions('hizb', 297, '٣٠').map(row => row.key)).toEqual(['17:99', '18:32']);
    expect(indexDivisions('hizb', 297, 'نصف الحزب ٣٠').map(row => row.key)).toEqual(['18:32']);
    expect(indexDivisions('juz', 297, 'الجزء ١٥').map(row => row.key)).toEqual(['17:1']);
    expect(indexDivisions('page', 297, 'صفحة ٢٩٨').map(row => row.page)).toEqual([298]);
    expect(hizbAt(298)).toBe(30);
    expect(indexDivisions('page', 1, '٢٩٨')).toEqual(indexDivisions('page', 1, '298'));
  });
});
