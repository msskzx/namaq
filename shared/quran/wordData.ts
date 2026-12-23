import words from '../data/quran/words.json';
import type { WordsData } from './words';

export const wordData = () => words as unknown as WordsData;
