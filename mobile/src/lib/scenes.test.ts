import { describe, expect, it } from 'vitest';
import { DARK_SEA_KEY } from '@shared/quran/scenes/darkSea';
import { RAHMAN_KEY } from '@shared/quran/scenes/rahman';
import { plainSpelling } from '@shared/quran/searchText';
import { UMAR_KEY } from '@shared/scenes/umar';
import { ayahOf } from './branches';
import { allScenes } from './links';
import { heldSections, shownScenes } from './scenes';

describe('the search and filter of «المشاهد»', () => {
  it('puts every scene the page lists in one section, and shows them all with no filter', () => {
    const all = allScenes().map(({ id }) => id);
    expect(shownScenes('')).toEqual(all);
    expect(heldSections().flatMap(({ id }) => shownScenes('', id)).sort()).toEqual([...all].sort());
  });

  it('can find every scene the page lists, so a new scene is not left out of the search', () => {
    expect(shownScenes('مشاهد').sort()).toEqual(allScenes().map(({ id }) => id).sort());
  });

  it('finds every scene of the Quran by the word «سورة», and an ayah in either digits', () => {
    expect(shownScenes('سورة').sort()).toEqual(shownScenes('', 'quran').sort());
    expect(shownScenes('سورة القلم')).toEqual(shownScenes('القلم ١٧'));
    expect(shownScenes('النور 40')).toEqual([DARK_SEA_KEY]);
  });

  it('finds every scene by the first words of each ayah it shows', () => {
    for (const { id, links } of allScenes().filter(scene => shownScenes('', 'quran').includes(scene.id)))
      for (const { ayah } of links.filter(link => 'ayah' in link))
        expect(shownScenes(ayahOf(ayah)!.words.slice(0, 4).map(plainSpelling).join(' ').replace(/ءَا/g, 'آ')), ayah).toContain(id);
    for (const typed of ['علمه البيان', 'فبأي آلاء ربكما', 'القرآن']) expect(shownScenes(typed), typed).toContain(RAHMAN_KEY);
    expect(shownScenes('وآية لهم الليل')).toHaveLength(1);
  });

  it('keeps the filter while searching', () => {
    expect(shownScenes('عمر', 'people')).toEqual([UMAR_KEY]);
    expect(shownScenes('عمر', 'quran')).toEqual([]);
    expect(shownScenes('بحر لجي', 'quran')).toEqual([DARK_SEA_KEY]);
  });
});
