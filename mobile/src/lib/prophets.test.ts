import { expect, it } from 'vitest';
import { STORY_MEANINGS, storyMeanings } from '@shared/quran/prophets/meanings';
import { spanWords, toldSlugs, toldStory } from '@shared/quran/prophets/told';
import { ayahMushafWords } from './mushaf';
import { prophetsNamed, shownProphets, storyLabel } from './prophets';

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

it('a prophet\'s story is found by its own name and by his, and the name after «قصة» is in the genitive', () => {
  for (const prophet of shownProphets) expect(prophetsNamed(storyLabel(prophet)), storyLabel(prophet)).toContain(prophet);
  const kifl = shownProphets.find(({ slug }) => slug === 'dhul-kifl')!;
  expect(storyLabel(kifl)).toContain('ذي الكفل');
  expect(prophetsNamed('ذو الكفل')).toEqual([kifl]);
});
