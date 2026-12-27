import fs from 'node:fs';
import { drawnText, sahihText } from '../../../mobile/src/lib/drawnText';
import { expect, test } from 'vitest';
import hafs from '../../../data/quran/hafsData_v18.json';
import { bookText } from '../../bookText';
import itqan from '../../../data/books/itqan.json';
import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import { mukhtarEntry, mukhtarPage, mukhtarPlace, mukhtarSize } from '../../lexicon/mukhtar';
import { gharibOfAyah } from '../../quran/wordBooks';
import { sadiPassages } from '../../quran/tafsirSadiData';
import { AYAT_SCENES, BOOK_SCENES, drawnName, drawnScene, pageAyat, pageKeys, sceneKeys, SURAH_SCENES, topicOf, type AyatScene } from './index';
import { sahihWords, surahKeys, surahMeanings } from './surah';
import { cutAfter, scenePassage, sceneWords, shownText, toldPassages } from './words';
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
    const shown = scene.pages.flatMap(page => [...bookText(scenePassage(scene, page, drawnText).text).split(/\s+/), ...(page !== scene.pages.at(-1) && cutAfter(scene, page) ? ['…'] : [])]);
    for (const [i, { words: [from] }] of scene.pages.entries()) expect(i === 0 || from === scene.pages[i - 1].words[1] || /[.:]$/.test(words[from - 1][0]), scene.id).toBe(true);
    expect(shown, scene.id).toEqual((scene.whole ? text.trim() : shownText(scene, drawnText)).split(/\s+/));
    expect(shown.length === words.length, scene.id).toBe(scene.whole);
    const [first] = scene.pages[0].words;
    expect(scene.book === 'siyar' ? words[first - 1]?.[0].at(-1) : first, scene.id).toBe(scene.book === 'siyar' ? ':' : 0);
    expect(shown.at(-1), scene.id).toMatch(/[.»،)]$/);
  }
});

test('the soft ink covers the names that carry a report, and stops where its story begins', () => {
  for (const scene of BOOK_SCENES) {
    const pages = scene.pages.map(page => toldPassages(scene, page, drawnText));
    for (const [i, { isnad, words }] of pages.entries()) {
      const both = [isnad, words].flatMap(part => (part ? [bookText(part.text)] : [])).join(' ');
      expect(both.split(/\s+/), scene.id).toEqual(bookText(scenePassage(scene, scene.pages[i], drawnText).text).split(/\s+/));
    }
    const told = pages.findIndex(({ words }) => words);
    expect(pages.slice(0, told + 1).some(({ isnad }) => isnad), scene.id).toBe(true);
    expect(pages.slice(told + 1).some(({ isnad }) => isnad), scene.id).toBe(false);
  }
  const [opening] = BOOK_SCENES.filter(({ id }) => id === 'dimad').map(scene => toldPassages(scene, scene.pages[0], drawnText));
  expect(bookText(opening.words!.text).replace(/\p{M}/gu, '')).toMatch(/^أن ضمادا /);
});

test('every word meaning explains a word of its own page, in the words of the book it opens', () => {
  for (const scene of AYAT_SCENES) for (const page of scene.pages) for (const { key, word, phrase, says } of drawnMeanings(scene, page)) {
    expect(pageKeys(scene, page), scene.id).toContain(key);
    expect(wordsOf(key).slice(word).join(' ').startsWith(phrase), `${scene.id}: ${phrase}`).toBe(true);
    expect(bookText(says.text), `${scene.id}: ${phrase}`).not.toBe('');
  }
});

const UNDER_THE_HADITH = '\nــ\n';
const COMMENTARIES: Partial<Record<string, string>> = { wahhaj: 'kawkab-wahhaj', fath: 'fath-al-bari' };

test('a word of a report is explained on its own page, in the words of the commentary it names', () => {
  for (const scene of BOOK_SCENES) for (const page of scene.pages) for (const { phrase, meaning, book, at, url } of page.meanings ?? []) {
    expect(bookText(scenePassage(scene, page, drawnText).text), scene.id).toContain(phrase);
    if (book === 'mukhtar') {
      const entries = Array.from({ length: mukhtarSize() }, (_, i) => mukhtarEntry(i).entry).filter(entry => mukhtarPage(entry) === url && mukhtarPlace(entry) === at);
      expect(entries.map(({ raw }) => raw).join('\n'), `${scene.id}: ${phrase}`).toContain(meaning);
      continue;
    }
    if (scene.book === 'siyar' && book === 'siyar') {
      const page = Number(at.split('/')[1].replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))));
      expect(drawnText({ ...scene, printed: [page, page] }), `${scene.id}: ${phrase}`).toContain(meaning);
      continue;
    }
    const [volume, ...printed] = at.split(/[/-]/).map(part => part.replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))));
    const pages = printed.map(number => fs.readFileSync(`data/history/sources/${COMMENTARIES[book]}/v${volume}/${number}.md`, 'utf8').trim());
    expect(pages.map((text, i) => (i ? text.split(UNDER_THE_HADITH).at(-1)?.trim() : text)).join(' '), `${scene.id}: ${phrase}`).toContain(meaning);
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
  expect(sceneKeys(topicOf(wadi))).toEqual(['13:17']);
});

const COMPARED_BY_EYE = ['tabari', 'qurtubi', 'ibnkathir', 'fath', 'badai', 'tirmidhi'];

test('a scene of a whole surah shows its ayat once and in order, and explains them in the words of its books', () => {
  const ownBooks: Partial<Record<string, (keys: string[]) => string>> = {
    sadi: keys => keys.flatMap(sadiPassages).map(({ text }) => bookText(text)).join('\n'),
    gharib: keys => keys.flatMap(gharibOfAyah).map(({ text }) => text).join('\n'),
    itqan: () => (itqan.entries as [number, string, string][]).map(([, , text]) => text).join('\n'),
  };
  for (const scene of SURAH_SCENES) {
    const keys = sceneKeys(scene);
    expect(keys, scene.id).toEqual((hafs as { sora: number; aya_no: number }[]).filter(({ sora }) => sora === scene.surah).map(({ aya_no }) => `${scene.surah}:${aya_no}`));
    for (const page of scene.pages) {
      for (const { ayah, word, phrase } of surahMeanings(page)) {
        const key = `${scene.surah}:${ayah}`;
        expect(surahKeys(scene, page), scene.id).toContain(key);
        expect(wordsOf(key).slice(word).join(' ').startsWith(phrase), `${scene.id}: ${phrase}`).toBe(true);
      }
      expect(() => drawnMeanings(scene, { meanings: surahMeanings(page) }), `${scene.id}: ${page.name}`).not.toThrow();
      for (const block of page.blocks) {
        if (block.kind === 'sahih') expect(() => sahihWords(block, sahihText), `${scene.id}: ${page.name}`).not.toThrow();
        if (block.kind !== 'words') continue;
        const book = ownBooks[block.book]?.(keys);
        if (!book) expect(COMPARED_BY_EYE, `${scene.id}: ${page.name}`).toContain(block.book);
        else for (const part of block.parts) expect(book, `${scene.id}: ${page.name}`).toContain(part);
      }
    }
  }
});
