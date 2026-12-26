import { drawnText } from '../../../mobile/src/lib/drawnText';
import { expect, test } from 'vitest';
import hafs from '../../../data/quran/hafsData_v18.json';
import { bookText } from '../../bookText';
import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import { sadiPassages } from '../../quran/tafsirSadiData';
import { AYAT_SCENES, BOOK_SCENES, drawnName, drawnScene, pageAyat, pageKeys, topicOf, type AyatScene } from './index';
import { scenePassage, sceneWords, shownText } from './words';
import { drawnMeanings, drawnTafsir } from './meanings';

const wordsOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  const text = (hafs as { sora: number; aya_no: number; aya_text: string }[]).find(each => each.sora === surah && each.aya_no === ayah)!.aya_text;
  return text.split(/\s+/).filter(word => word !== '۞');
};

test('every scene shows the words of its ayat or its report once, whole and in order', () => {
  for (const scene of AYAT_SCENES) {
    const shown = scene.pages.filter(({ explains }) => explains === undefined).flatMap(page => pageAyat(scene, page)).flatMap(({ key, skip, until, ends }) => [...wordsOf(key).slice(0, -1).slice(skip, until), ...(ends ? [key] : [])]);
    const ayat = Array.from({ length: scene.pages.at(-1)!.to - scene.pages[0].from + 1 }, (_, i) => `${scene.surah}:${scene.pages[0].from + i}`);
    expect(shown, scene.id).toEqual(ayat.flatMap(key => [...wordsOf(key).slice(0, -1), key]));
  }
  for (const scene of BOOK_SCENES) {
    const { text, words } = sceneWords(scene, drawnText);
    const shown = scene.pages.flatMap(page => bookText(scenePassage(scene, page, drawnText).text).split(/\s+/));
    expect(shown, scene.id).toEqual((scene.whole ? text.trim() : shownText(scene, drawnText)).split(/\s+/));
    expect(shown.length === words.length, scene.id).toBe(scene.whole);
    const [first] = scene.pages[0].words;
    expect(scene.book === 'siyar' ? words[first - 1]?.[0].at(-1) : first, scene.id).toBe(scene.book === 'siyar' ? ':' : 0);
    expect(shown.at(-1), scene.id).toMatch(/[.»،]$/);
  }
});

test('every word meaning explains a word of its own page, in the words of the book it opens', () => {
  for (const scene of AYAT_SCENES) for (const page of scene.pages) for (const { key, word, phrase, says } of drawnMeanings(scene, page)) {
    expect(pageKeys(scene, page), scene.id).toContain(key);
    expect(wordsOf(key).slice(word).join(' ').startsWith(phrase), `${scene.id}: ${phrase}`).toBe(true);
    expect(bookText(says.text), `${scene.id}: ${phrase}`).not.toBe('');
  }
});

test('a scene that shows the tafsir of an ayah shows all of it, paragraph after paragraph', () => {
  for (const scene of AYAT_SCENES) {
    const told = scene.pages.flatMap(page => drawnTafsir(scene, page) ?? []).map(({ words }) => bookText(words.text));
    if (!told.length) continue;
    const { from } = scene.pages.find(({ explains }) => typeof explains === 'number')!;
    const [ayah, ...paragraphs] = bookText(sadiPassages(`${scene.surah}:${from}`)[0].text).split('\n');
    expect(ayah, scene.id).toMatch(/^﴿[^﴾]*﴾\.?$/);
    expect(told, scene.id).toEqual(paragraphs);
  }
});

test("the ar-Ra'd scene opens with ayah 16, but its name and its shared picture are about ayah 17 alone", () => {
  const wadi = drawnScene('wadi') as AyatScene;
  expect(pageKeys(wadi, wadi.pages[0])).toEqual(['13:16']);
  expect(drawnName(wadi)).toBe(`${surahName(13)} ${num(17)}`);
  expect([...new Set(topicOf(wadi).pages.flatMap(page => pageKeys(wadi, page)))]).toEqual(['13:17']);
});
