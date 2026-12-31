import type { CompareEntry } from './comparePool';
import type { Father } from './lineagePool';
import type { ChainAsk } from './chainPool';
import type { SahihAsk } from './chapterAsks';
import type { WhichSurahPool } from './surahPool';
import type { StoredProphetAyah } from './prophetPool';
import type { LexiconPools } from './lexiconScan';
import type { RootPool } from './lexiconRootPool';

export type PhonePools = {
  nasabFill: string[];
  nasabFathers: Father[];
  fatherKeys: Record<string, string>;
  virtue: string[];
  sahihKitab: Record<string, SahihAsk[]>;
  compare: CompareEntry[];
  recite: number[];
  hadithChain: ChainAsk[];
  whichSurah: WhichSurahPool;
  meaning: number[];
  prophetStory: StoredProphetAyah[];
  kunya: number[];
  laqab: number[];
  lexicon: LexiconPools;
  lexiconRoot: RootPool;
  pairs: import('../peoplePairs').PeoplePairs;
  feed: import('../buildFeedLists').FeedLists;
  ties: string[];
};
