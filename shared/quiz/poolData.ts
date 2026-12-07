import poolsJson from './pools.json';
import type { CompareEntry } from './compareQuiz';
import type { SahihAsk } from './sahih';
import type { WhichSurahPool } from './whichSurah';
import type { StoredProphetAyah } from './prophetStory';

export type QuizPools = { nasabFill: string[]; virtue: string[]; sahihKitab: Record<string, SahihAsk[]>; compare: CompareEntry[]; whichSurah: WhichSurahPool; meaning: number[]; prophetStory: StoredProphetAyah[]; kunya: number[]; laqab: number[] };

export const POOLS = poolsJson as unknown as QuizPools;
