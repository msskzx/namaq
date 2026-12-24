import { placedMeanings, type PlacedMeaning } from '../../scenes/drawn/meanings';
import data from './meanings.json';
import { spanWords, type AyatSpan } from './told';

type StoryMeaning = { word: number; count?: number; meaning: string };

export const STORY_MEANINGS: Record<string, StoryMeaning[]> = data;

export function storyMeanings(ayat: AyatSpan, wordsOf: (key: string) => readonly string[]): PlacedMeaning[] {
  return spanWords(ayat, wordsOf).flatMap(({ key, from, words }) =>
    placedMeanings(key, (STORY_MEANINGS[key] ?? []).filter(({ word }) => word >= from && word < from + words.length)
      .map(({ word, count = 1, meaning }) => ({ word, meaning, phrase: words.slice(word - from, word - from + count).join(' ') }))));
}
