import poemData from './tuhfat-al-atfal.json';
import { passage, type Passage } from '../bookText';
import { numberVerses, type NumberedVerse, type Poem } from './poem';

export const TUHFA = poemData as Poem;
export const TUHFA_CHAPTERS = numberVerses(TUHFA);
const VERSES = TUHFA_CHAPTERS.flatMap(chapter => chapter.verses);

export const tuhfaVerse = (number: number): NumberedVerse | undefined => VERSES[number - 1];

export const tuhfaHalves = (verse: NumberedVerse): [Passage, Passage] =>
  [passage('tuhfa', verse.number * 2 - 2, verse.first), passage('tuhfa', verse.number * 2 - 1, verse.second)];
