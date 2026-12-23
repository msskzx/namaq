import { readingData } from './editionData';
import type { WordDifference } from './qiraat';

export const qiraatOf = (key: string): WordDifference[] => readingData().get(key) ?? [];
export const hasQiraat = (key: string) => readingData().has(key);
export const qiraatAyat = (): string[] => [...readingData().keys()];
