import poemData from './tuhfat-al-atfal.json';
import { passage, piecesOf, type BookPiece, type Passage } from '../bookText';
import { num } from '../quran/arabicNumber';
import { numberVerses, type NumberedVerse, type Poem } from './poem';

export const TUHFA = poemData as Poem;
export const TUHFA_CHAPTERS = numberVerses(TUHFA);
const VERSES = TUHFA_CHAPTERS.flatMap(chapter => chapter.verses);

export const tuhfaPartItem = (verses: readonly NumberedVerse[]) => `${verses[0].number}-${verses[verses.length - 1].number}`;
export const tuhfaPart = (item: string) => TUHFA_CHAPTERS.find(chapter => chapter.verses.length > 0 && tuhfaPartItem(chapter.verses) === item);

export const tuhfaVerse = (number: number): NumberedVerse | undefined => VERSES[number - 1];

export const TUHFA_JOIN = ' ۞ ';

export const tuhfaPieces = (verse: NumberedVerse): BookPiece[] =>
  piecesOf([{ book: 'tuhfa', at: verse.number * 2 - 2, text: verse.first }, { book: 'tuhfa', at: verse.number * 2 - 1, text: verse.second }], TUHFA_JOIN);

export const tuhfaHalves = (verse: NumberedVerse): [Passage, Passage] =>
  [passage('tuhfa', verse.number * 2 - 2, verse.first), passage('tuhfa', verse.number * 2 - 1, verse.second)];

export const tuhfaLabel = (verse: NumberedVerse): string => `${num(verse.number)}: ${verse.first}، ${verse.second}`;
