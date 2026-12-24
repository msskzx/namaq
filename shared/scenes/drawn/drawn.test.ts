import { hadithRoutes } from '../../../mobile/src/lib/drawnHadith';
import { expect, test } from 'vitest';
import hafs from '../../../data/quran/hafsData_v18.json';
import { bookText } from '../../bookText';
import { AYAT_SCENES, HADITH_SCENES, pageAyat, pageKeys } from './index';
import { hadithPassage, hadithWords } from './hadith';
import { drawnMeanings } from './meanings';

const wordsOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  const text = (hafs as { sora: number; aya_no: number; aya_text: string }[]).find(each => each.sora === surah && each.aya_no === ayah)!.aya_text;
  return text.split(/\s+/).filter(word => word !== '۞');
};

test('every scene shows the words of its ayat or its hadith once, whole and in order', () => {
  for (const scene of AYAT_SCENES) {
    const shown = scene.pages.flatMap(page => pageAyat(scene, page)).flatMap(({ key, skip, until, ends }) => [...wordsOf(key).slice(0, -1).slice(skip, until), ...(ends ? [key] : [])]);
    const ayat = Array.from({ length: scene.pages.at(-1)!.to - scene.pages[0].from + 1 }, (_, i) => `${scene.surah}:${scene.pages[0].from + i}`);
    expect(shown, scene.id).toEqual(ayat.flatMap(key => [...wordsOf(key).slice(0, -1), key]));
  }
  for (const scene of HADITH_SCENES) {
    const { text, words } = hadithWords(scene, hadithRoutes);
    const shown = scene.pages.flatMap(page => bookText(hadithPassage(scene, page, hadithRoutes).text).split(/\s+/));
    expect(shown, scene.id).toEqual(text.trim().split(/\s+/).slice(0, scene.whole ? undefined : shown.length));
    expect(shown.length === words.length, scene.id).toBe(scene.whole);
    expect(shown.at(-1), scene.id).toMatch(/[.»]$/);
  }
});

test('every word meaning explains a word of its own page, in the words of the book it opens', () => {
  for (const scene of AYAT_SCENES) for (const page of scene.pages) for (const { key, word, phrase, says } of drawnMeanings(scene, page)) {
    expect(pageKeys(scene, page), scene.id).toContain(key);
    expect(wordsOf(key).slice(word).join(' ').startsWith(phrase), `${scene.id}: ${phrase}`).toBe(true);
    expect(bookText(says.text), `${scene.id}: ${phrase}`).not.toBe('');
  }
});
