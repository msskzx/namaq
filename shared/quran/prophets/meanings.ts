import { placedMeanings, type PlacedMeaning, type WordMeaning } from '../../scenes/drawn/meanings';
import data from './meanings.json';
import { spanKeys, type AyatSpan } from './told';

export const STORY_MEANINGS: Record<string, WordMeaning[]> = data;

export function storyMeanings(ayat: AyatSpan): PlacedMeaning[] {
  const [from, until] = ayat[3] ?? [0, Infinity];
  return spanKeys(ayat).flatMap(key => placedMeanings(key, (STORY_MEANINGS[key] ?? []).filter(({ word }) => word >= from && word < until)));
}
