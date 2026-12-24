import { expect, test } from 'vitest';
import hafs from '../../../data/quran/hafsData_v18.json';
import { bookText } from '../../bookText';
import { DRAWN_SCENES, drawnName, pageKeys } from './index';
import { drawnMeanings } from './meanings';

const wordsOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  const text = (hafs as { sora: number; aya_no: number; aya_text: string }[]).find(each => each.sora === surah && each.aya_no === ayah)!.aya_text;
  return text.split(/\s+/).filter(word => word !== '۞');
};

test.each(DRAWN_SCENES.map(scene => [drawnName(scene), scene] as const))('%s shows every ayah once and in order, and its picture moves forward with the pages', (_, scene) => {
  const ayat = scene.pages.flatMap(page => pageKeys(scene, page)).map(key => Number(key.split(':')[1]));
  expect(ayat).toEqual(Array.from({ length: ayat.length }, (_each, i) => scene.pages[0].from + i));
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
