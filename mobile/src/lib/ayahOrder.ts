import surahRows from '@shared/data/quran/surahs.json';

export const AYAH_ORDER: readonly string[] = [...surahRows].sort((a, b) => a.number - b.number)
  .flatMap(row => Array.from({ length: row.numberOfAyat }, (_, i) => `${row.number}:${i + 1}`));

export const AYAH_INDEX: ReadonlyMap<string, number> = new Map(AYAH_ORDER.map((key, i) => [key, i]));
