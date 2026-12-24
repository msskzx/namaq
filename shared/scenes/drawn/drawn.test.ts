import { expect, test } from 'vitest';
import hafs from '../../../data/quran/hafsData_v18.json';
import { bookText } from '../../bookText';
import { DRAWN_SCENES, drawnName, pageAyat, pageKeys, pageNames, type DrawnScene } from './index';
import { drawnMeanings } from './meanings';

const wordsOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  const text = (hafs as { sora: number; aya_no: number; aya_text: string }[]).find(each => each.sora === surah && each.aya_no === ayah)!.aya_text;
  return text.split(/\s+/).filter(word => word !== '۞');
};

test.each(DRAWN_SCENES.map(scene => [drawnName(scene), scene] as const))('%s shows every ayah once and in order, and its picture moves forward with the pages', (_, scene) => {
  const shown = scene.pages.flatMap(page => pageAyat(scene, page)).flatMap(({ key, skip, until, ends }) => [...wordsOf(key).slice(0, -1).slice(skip, until), ...(ends ? [key] : [])]);
  const ayat = Array.from({ length: scene.pages.at(-1)!.to - scene.pages[0].from + 1 }, (_each, i) => `${scene.surah}:${scene.pages[0].from + i}`);
  expect(shown).toEqual(ayat.flatMap(key => [...wordsOf(key).slice(0, -1), key]));
  const times = scene.pages.flatMap(page => [page.start, page.stop]);
  expect(times).toEqual([...times].sort((a, b) => a - b));
});

test.each(DRAWN_SCENES.map(scene => [drawnName(scene), scene] as const))('%s explains words of its own page, in the words of the book it opens', (_, scene) => {
  const all = scene.pages.flatMap(page => drawnMeanings(scene, page).map(meaning => ({ meaning, keys: pageKeys(scene, page) })));
  expect(all.length).toBeGreaterThan(0);
  for (const { meaning, keys } of all) {
    expect(keys).toContain(meaning.key);
    expect(wordsOf(meaning.key).slice(meaning.word).join(' ').startsWith(meaning.phrase)).toBe(true);
    expect(bookText(meaning.says.text)).not.toBe('');
  }
});

test('an ayah over two pages is cut between two words, numbered at its end, and each page has its own name', () => {
  const page = { from: 21, to: 21, start: 0, stop: 1, darkInk: false, meanings: [] };
  const scene: DrawnScene = { id: 'one', surah: 59, pages: [{ ...page, until: 13 }, { ...page, skip: 13 }] };
  expect(scene.pages.flatMap(each => pageAyat(scene, each))).toEqual([{ key: '59:21', skip: 0, until: 13, ends: false }, { key: '59:21', skip: 13, until: undefined, ends: true }]);
  expect(pageNames(scene)).toEqual(['الآية ٢١، ١ من ٢', 'الآية ٢١، ٢ من ٢']);
});
