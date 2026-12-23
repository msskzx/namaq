import readings from '../data/quran/qiraat.json';
import sadi from '../data/quran/tafsirSadi.json';
import { once } from '../once';
import type { SadiText } from './phoneQuran';
import type { WordDifference } from './qiraat';

export const readingData = once(() => new Map(Object.entries(readings.ayat as unknown as Record<string, WordDifference[]>)));
export const sadiText = once((): SadiText[] => {
  const rows = sadi.passages as [number, number, number, number, number, string][];
  return rows.map(([surah, from, to, first, last, text]) => ({ surah, from, to, first, last, text, source: sadi.source }));
});
