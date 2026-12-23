import { wordData } from '@shared/quran/quranData';
import type { WordsData } from '@shared/quran/words';

export const words: WordsData = {
  get lemmas() { return wordData().lemmas; },
  get ayat() { return wordData().ayat; },
};

export const corpusText = (shown: string[]) => shown.filter(word => !word.startsWith('﴿') && word !== '۞');
