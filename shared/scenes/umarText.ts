import built from '../data/scenes/umarHadith.json';
import { passage, type Passage } from '../bookText';
import { bareHadith } from '../hadith';
import { UMAR_TEXTS, type UmarText, type UmarTextKey } from './umar';

export type HadithWord = { words: Passage; phrase: number; umar: boolean; name: boolean; red: boolean };

const UMAR_NAME = /^[وف]?عمر[،:.؟"»]*$/;

const PAUSE = /[،:.؟]["»]?$/;
const plain = (word: string) => bareHadith(word).replace(/[،:.؟"»«]+/g, '');

function redRun(words: readonly string[], phrase: string | undefined) {
  const want = phrase?.split(' ') ?? [];
  const bare = words.map(plain);
  const at = want.length ? bare.findIndex((_, i) => want.every((w, k) => bare[i + k] === w)) : -1;
  return (i: number) => at >= 0 && i >= at && i < at + want.length;
}

export function umarTextWords(key: UmarTextKey): HadithWord[] {
  const { book, n, text } = built[key];
  const source: UmarText = UMAR_TEXTS[key];
  const umarWord = source.umar === undefined ? undefined : bareHadith(source.umar);
  let phrase = 0;
  let umarSeen = false;
  const words = text.split(' ');
  const red = redRun(words, source.red);
  return words.map((word, i) => {
    const umar = !umarSeen && umarWord !== undefined && bareHadith(word) === umarWord;
    umarSeen ||= umar;
    const found = { words: passage(book as 'bukhari' | 'tirmidhi' | 'siyar', n, word, true), phrase, umar, name: UMAR_NAME.test(bareHadith(word)), red: red(i) };
    if (PAUSE.test(word)) phrase++;
    return found;
  });
}

export const umarHadithWords = () => umarTextWords('companion');

export const umarHadithPhrases = (words: readonly HadithWord[]) => (words.at(-1)?.phrase ?? -1) + 1;

export const umarIsnad = (key: UmarTextKey): Passage | undefined => {
  const { book, n, isnad } = built[key] as { book: UmarText['book']; n: number; isnad?: string };
  return isnad === undefined ? undefined : passage(book, n, isnad);
};
