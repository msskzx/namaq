import gharib from '../data/quran/gharib';
import marks from '../data/quran/gharibWords.json';
import words from '../data/quran/words.json';
import { gharibPassage, gharibWordList, type GharibWordsData } from './gharib';
import type { WordsData } from './words';

// see docs/plans/word-counts-app.md
export const GHARIB_WORD_LIST = gharibWordList(gharib, marks as unknown as GharibWordsData, words as unknown as WordsData);

export const gharibWordPassage = (at: number) => gharibPassage(gharib, at);
