import { describe, expect, it } from 'vitest';
import { ayahContexts } from '@shared/quran/ayahContext';
import { loadReaderAyat } from './readerAyat';

describe('loadReaderAyat', () => {
  it('loads the complete original corpus, including context outside shared opening groups', async () => {
    const all = await loadReaderAyat();

    expect(all).toHaveLength(6236);
    expect(new Set(all.map(item => item.key)).size).toBe(6236);
    expect(ayahContexts(all, ['1:1', '1:7', '2:1', '114:6']).map(({ ayah, before, after }) => [
      ayah.key, before?.key ?? null, after?.key ?? null,
    ])).toEqual([
      ['1:1', null, '1:2'],
      ['1:7', '1:6', null],
      ['2:1', null, '2:2'],
      ['114:6', '114:5', null],
    ]);
    const [crossPage] = ayahContexts(all, ['2:142']);
    expect(crossPage.before).toMatchObject({ key: '2:141', page: 21 });
    expect(crossPage.ayah).toMatchObject({ key: '2:142', page: 22 });
    expect(crossPage.after).toMatchObject({ key: '2:143', page: 22 });
    const [first, second] = ayahContexts(all, ['94:6', '94:5']);
    expect(first.ayah).toMatchObject({ key: '94:5', page: 597, words: ['فَإِنَّ', 'مَعَ', 'ٱلۡعُسۡرِ', 'يُسۡرًا'] });
    expect(second.ayah).toMatchObject({ key: '94:6', page: 597, words: ['إِنَّ', 'مَعَ', 'ٱلۡعُسۡرِ', 'يُسۡرٗا'] });
    expect(first.after).toEqual(second.ayah);
    expect(second.before).toEqual(first.ayah);
  });
});
