import { placedMeanings, type PlacedMeaning, type WordMeaning } from '../../scenes/drawn/meanings';
import data from './meanings.json';
import { spanWords, type AyatSpan } from './told';

export const STORY_MEANINGS: Record<string, WordMeaning[]> = data;

export function storyMeanings(ayat: AyatSpan, wordsOf: (key: string) => readonly string[]): PlacedMeaning[] {
  return spanWords(ayat, wordsOf).flatMap(({ key, from, words }) =>
    placedMeanings(key, (STORY_MEANINGS[key] ?? []).filter(({ word }) => word >= from && word < from + words.length)));
}
