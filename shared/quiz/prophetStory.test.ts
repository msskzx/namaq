import { describe, expect, it } from 'vitest';
import corpus from '../quran/quranText/corpus';
import { normalizeWord } from '../quran/normalize';
import { STORIES } from '../quran/prophets/stories';
import { prophetAyat, prophetStoryQuiz } from './prophetStory';
import { ayahPlaces } from '../quran/ayahPlaces';
import { SURAH_NAMES } from '../quran/surahNames';

const PROPHET_WORDS = ['ادم', 'ادريس', 'نوح', 'هود', 'صلح', 'صالح', 'ابرهيم', 'ابرهم', 'لوط', 'شعيب', 'يعقوب', 'يوسف', 'ايوب', 'يونس', 'موسي', 'هرون', 'الياس', 'اليسع', 'داود', 'سليمن', 'زكريا', 'يحيي', 'عيسي', 'المسيح', 'اسمعيل', 'اسحق'];

const items = prophetAyat();

describe('«في قصة مَن هذه الآيات؟»', () => {
  it('draws the prophet first, evenly, so no prophet with many runs becomes the safe guess', () => {
    const prophets = new Set(items.map(item => item.slug)).size;
    expect(prophets).toBeGreaterThan(1);
    const asked = prophetStoryQuiz.questions({ range: null, filters: {} }, 'easy', Math.random, prophets).map(question => question.correctAnswer);
    expect(new Set(asked).size).toBe(prophets);
  });

  it('asks a run of two or three ayat in a row from one passage, names no prophet in them, and its source names every ayah shown', () => {
    expect(items.length).toBeGreaterThan(0);
    const ayat = new Map((corpus.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ayah.words]));
    for (const item of items) {
      expect([2, 3]).toContain(item.keys.length);
      const at = item.passage.indexOf(item.keys[0]);
      expect(item.passage.slice(at, at + item.keys.length)).toEqual(item.keys);
      for (const key of item.keys) expect(ayat.get(key)!.some(word => PROPHET_WORDS.some(name => normalizeWord(word).replace(/[^ء-ي]/g, '').includes(name)))).toBe(false);
    }
    for (const question of prophetStoryQuiz.questions({ range: null, filters: {} }, 'easy', Math.random)) {
      const item = items.find(each => question.ayahKey === each.keys[0])!;
      expect(question.sources[0].at).toBe(ayahPlaces(item.keys, SURAH_NAMES));
    }
  });

  it('asks only a run holding a word of that prophet\'s story: one no other story has, said in two of its ayat at least', () => {
    const told = Object.entries(STORIES).flatMap(([slug, story]) => story.events.flatMap(event => event.segments.flatMap(({ surah, range: [lo, hi] }) =>
      Array.from({ length: hi - lo + 1 }, (_, k) => ({ slug, key: `${surah}:${lo + k}` })))));
    const lemmas = new Map((corpus.ayat as { key: string; lemmas?: (string | null)[] }[]).map(ayah => [ayah.key, (ayah.lemmas ?? []).filter((lemma): lemma is string => !!lemma)]));
    const ownWord = (key: string, slug: string) => lemmas.get(key)!.some(lemma => {
      const tellers = told.filter(each => lemmas.get(each.key)!.includes(lemma));
      return tellers.every(each => each.slug === slug) && new Set(tellers.map(each => each.key)).size >= 2;
    });
    expect(items.filter(item => !item.keys.some(key => ownWord(key, item.slug))).map(item => item.keys[0])).toEqual([]);
  });

  it('never offers Ya\'qub, peace be upon him, on an ayah of the story of Yusuf, which is his story too', () => {
    const drawn = Array.from({ length: 8 }, () => prophetStoryQuiz.questions({ range: null, filters: { surahs: '12' } }, 'hard', Math.random)).flat();
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.filter(question => question.choices.some(choice => choice.value === 'yaqub'))).toEqual([]);
  });

  it('never asks an ayah two stories tell, so no wrong choice is also right', () => {
    const told = new Map<string, Set<string>>();
    for (const [slug, story] of Object.entries(STORIES)) {
      for (const event of story.events) for (const { surah, range: [lo, hi] } of event.segments) {
        for (let ayah = lo; ayah <= hi; ayah++) told.set(`${surah}:${ayah}`, (told.get(`${surah}:${ayah}`) ?? new Set()).add(slug));
      }
    }
    expect(items.filter(item => item.keys.some(key => told.get(key)!.size > 1))).toEqual([]);
  });

  it('never asks an ayah whose words another prophet\'s story also says, however short, so no wrong choice says it too', () => {
    const plain = new Map((corpus.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ` ${ayah.words.map(word => normalizeWord(word).replace(/[^ء-ي]/g, '')).join(' ')} `]));
    const told = Object.entries(STORIES).flatMap(([slug, story]) => story.events.flatMap(event => event.segments.flatMap(({ surah, range: [lo, hi] }) =>
      Array.from({ length: hi - lo + 1 }, (_, k) => ({ slug, text: plain.get(`${surah}:${lo + k}`)! })))));
    expect(items.filter(item => item.keys.some(key => told.some(other => other.slug !== item.slug && other.text.includes(plain.get(key)!)))).map(item => item.keys[0])).toEqual([]);
  });

  it('never offers as wrong a prophet whose story holds the ayat around it, nor Harun for Musa', () => {
    for (const question of prophetStoryQuiz.questions({ range: null, filters: {} }, 'easy', Math.random)) {
      const item = items.find(each => question.ayahKey === each.keys[0])!;
      const wrong = question.choices.map(choice => choice.value).filter(slug => slug !== question.correctAnswer);
      expect(wrong.filter(slug => item.nearby.includes(slug))).toEqual([]);
      if (question.correctAnswer === 'musa') expect(wrong).not.toContain('harun');
    }
  });
});
