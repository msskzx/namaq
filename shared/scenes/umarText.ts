import built from '../data/scenes/umarHadith.json';
import { passage, type Passage } from '../bookText';

export type HadithWord = { words: Passage; phrase: number; umar: boolean };

const PAUSE = /[،:.]$/;

export function umarHadithWords(): HadithWord[] {
  let phrase = 0;
  let umarSeen = false;
  return built.text.split(' ').map(text => {
    const umar = !umarSeen && text === 'عُمَرُ';
    umarSeen ||= umar;
    const word = { words: passage('bukhari', built.n, text, true), phrase, umar };
    if (PAUSE.test(text)) phrase++;
    return word;
  });
}

export const umarHadithPhrases = (words: readonly HadithWord[]) => (words.at(-1)?.phrase ?? -1) + 1;
