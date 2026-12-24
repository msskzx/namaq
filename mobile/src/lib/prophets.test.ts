import { describe, expect, it } from 'vitest';
import { PROPHETS } from '@shared/quran/prophets';
import { STORIES } from '@shared/quran/prophets/stories';
import { storyKeys } from '@shared/quran/prophets/story';
import { STORY_MEANINGS, storyMeanings } from '@shared/quran/prophets/meanings';
import { spanWords, toldSlugs, toldStory } from '@shared/quran/prophets/told';
import { ayahMushafWords } from './mushaf';
import { prophetStory } from './prophets';

describe.each(PROPHETS.filter(({ slug }) => STORIES[slug]))('$slug on the phone', ({ slug }) => {
  it('builds every station from the bundled Quran, with every ayah of the story', () => {
    const story = prophetStory(slug)!;
    const shown = story.events.flatMap(e => e.segments.flatMap(g => g.lines.map(l => `${g.surah}:${l.ayah}`)));
    expect(shown).toEqual(storyKeys(STORIES[slug].events));
    expect(story.events.every(e => e.segments.every(g => g.name && g.lines.every(l => l.text)))).toBe(true);
  });
});

it('every ayah a told scene names is on the page, with its number when its last word is', () => {
  const shown = toldSlugs().flatMap(slug => toldStory(slug)!.scenes.flatMap(({ ayat, others }) => [ayat, ...others]));
  expect(shown.length).toBeGreaterThan(0);
  for (const ayat of shown) {
    const parts = spanWords(ayat, ayahMushafWords);
    expect(parts.every(({ words }) => words.length), ayat.join(':')).toBe(true);
    expect(parts.slice(0, -1).every(({ whole }) => whole), ayat.join(':')).toBe(true);
  }
});

it('every word meaning of a told story explains a word its scene shows, in the words of the book it opens', () => {
  const shown = toldSlugs().flatMap(slug => toldStory(slug)!.scenes.flatMap(({ ayat }) => storyMeanings(ayat, ayahMushafWords)));
  expect([...new Set(shown.map(({ key, word }) => `${key}/${word}`))].sort()).toEqual(Object.entries(STORY_MEANINGS).flatMap(([key, list]) => list.map(({ word }) => `${key}/${word}`)).sort());
  for (const { key, word, phrase } of shown) expect(phrase.split(' '), `${key}/${word}`).toHaveLength(STORY_MEANINGS[key].find(each => each.word === word)!.count ?? 1);
});
