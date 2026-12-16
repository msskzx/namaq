import built from '../data/scenes/umarHadith.json';
import { passage, type Passage } from '../bookText';
import { bareHadith } from '../hadith';
import { UMAR_TEXTS, type UmarText, type UmarTextKey } from './umar';

export type HadithWord = { words: Passage; phrase: number; umar: boolean };

const PAUSE = /[،:.؟]["»]?$/;

export function umarTextWords(key: UmarTextKey): HadithWord[] {
  const { book, n, text } = built[key];
  const source: UmarText = UMAR_TEXTS[key];
  const umarWord = source.umar === undefined ? undefined : bareHadith(source.umar);
  let phrase = 0;
  let umarSeen = false;
  return text.split(' ').map(word => {
    const umar = !umarSeen && umarWord !== undefined && bareHadith(word) === umarWord;
    umarSeen ||= umar;
    const found = { words: passage(book as 'bukhari' | 'tirmidhi' | 'siyar', n, word, true), phrase, umar };
    if (PAUSE.test(word)) phrase++;
    return found;
  });
}

export const umarHadithWords = () => umarTextWords('companion');

export const umarHadithPhrases = (words: readonly HadithWord[]) => (words.at(-1)?.phrase ?? -1) + 1;
