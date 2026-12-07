import poolsJson from './pools.json';
import type { CompareEntry } from './compareQuiz';
import type { Father } from './nasabFill';
import type { ChainAsk } from './hadith';
import type { SahihAsk } from './sahih';
import type { WhichSurahPool } from './whichSurah';
import type { StoredProphetAyah } from './prophetStory';
import type { LexiconPools } from './lexiconPairs';

export type QuizPools = { nasabFill: string[]; nasabFathers: Father[]; fatherKeys: Record<string, string>; virtue: string[]; sahihKitab: Record<string, SahihAsk[]>; compare: CompareEntry[]; recite: number[]; hadithChain: ChainAsk[]; whichSurah: WhichSurahPool; meaning: number[]; prophetStory: StoredProphetAyah[]; kunya: number[]; laqab: number[]; lexicon: LexiconPools };

export const POOLS = poolsJson as unknown as QuizPools;
