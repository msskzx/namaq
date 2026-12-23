import { wordData } from './quran/wordData';
import { gharibData } from './quran/gharibData';
import corpus from './quran/quranText/corpus';
import { mukhtarOfRoot } from './lexicon/mukhtar';

import { buildFeedLists, singleRoot, type FeedLists } from './buildFeedLists';
export type { FeedLists } from './buildFeedLists';

export const lexiconEntryOf = (text: string) => {
  const root = singleRoot(text, wordData());
  return root ? mukhtarOfRoot(root) : null;
};

export function feedLists(): FeedLists {
  return buildFeedLists(gharibData(), new Map(corpus.ayat.map(ayah => [ayah.key, ayah.words.length])), wordData(), root => mukhtarOfRoot(root)?.at);
}
