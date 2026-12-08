import { describe, expect, it } from 'vitest';
import corpus from '../quran/quranText/corpus';
import { normalizeWord } from '../quran/normalize';
import { STORIES } from '../quran/prophets/stories';
import { prophetAyat, prophetStoryQuiz } from './prophetStory';

const items = prophetAyat();

describe('«في قصة مَن هذه الآية؟»', () => {
  it('asks only ayat whose passage has an ayah naming the prophet, and that ayah is the reference', () => {
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.passage).toContain(item.key);
      expect(item.passage).toContain(item.named);
      expect(item.named).not.toBe(item.key);
    }
    const [question] = prophetStoryQuiz.questions({ range: null, filters: {} }, 'easy', () => 0.5, 1);
    expect(question.sources[0].quote).toBeTruthy();
  });

  it('never asks an ayah two stories tell, so no wrong choice is also right', () => {
    const told = new Map<string, Set<string>>();
    for (const [slug, story] of Object.entries(STORIES)) {
      for (const event of story.events) for (const { surah, range: [lo, hi] } of event.segments) {
        for (let ayah = lo; ayah <= hi; ayah++) told.set(`${surah}:${ayah}`, (told.get(`${surah}:${ayah}`) ?? new Set()).add(slug));
      }
    }
    expect(items.filter(item => told.get(item.key)!.size > 1)).toEqual([]);
  });

  it('never asks an ayah whose words another prophet\'s story also says, however short, so no wrong choice says it too', () => {
    const plain = new Map((corpus.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ` ${ayah.words.map(word => normalizeWord(word).replace(/[^ء-ي]/g, '')).join(' ')} `]));
    const told = Object.entries(STORIES).flatMap(([slug, story]) => story.events.flatMap(event => event.segments.flatMap(({ surah, range: [lo, hi] }) =>
      Array.from({ length: hi - lo + 1 }, (_, k) => ({ slug, text: plain.get(`${surah}:${lo + k}`)! })))));
    expect(items.filter(item => told.some(other => other.slug !== item.slug && other.text.includes(plain.get(item.key)!))).map(item => item.key)).toEqual([]);
  });

  it('never offers as wrong a prophet whose story holds the ayat around it, nor Harun for Musa', () => {
    for (const question of prophetStoryQuiz.questions({ range: null, filters: {} }, 'easy', Math.random)) {
      const item = items.find(each => question.ayahKey === each.key)!;
      const wrong = question.choices.map(choice => choice.value).filter(slug => slug !== question.correctAnswer);
      expect(wrong.filter(slug => item.nearby.includes(slug))).toEqual([]);
      if (question.correctAnswer === 'musa') expect(wrong).not.toContain('harun');
    }
  });
});
