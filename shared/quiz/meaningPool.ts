import type { GharibData, GharibWordsData } from '../quran/gharib';
import { explainedBy, GHARIB_BOOK, gharibMeaning, gharibPage, type GharibEntry } from '../quran/gharib';
import { num } from '../quran/arabicNumber';
import { SURAH_NAMES } from '../quran/surahNames';
import { shuffle, type Random } from './random';
import { givesAway } from './giveaway';
import type { ChoiceQuestion } from './choiceKinds';
type Verses = ReadonlyMap<string,{words:string[]}>;
export const MEANING = 'MEANING';
export const MEANING_NAME = 'ما المعنى؟';

export function placeOf(entry: GharibEntry, verses: Verses) {
  const [ayah, from, to] = entry[4][0];
  const key = `${entry[0]}:${ayah}`;
  const words = verses.get(key)?.words ?? [];
  return { key, ayah, from, to, words, quote: words.slice(from, to + 1).join(' ') };
}

// see docs/plans/alfaz-al-quran.md
export const WORDS_OF_THE_ANSWER: Record<string, number[]> = {
  '6:91:0': [0, 1, 2, 3, 4], '6:136:2': [3, 5], '7:57:4': [4], '9:47:7': [7], '16:52:5': [7], '19:23:0': [0], '23:68:0': [1, 2],
  '29:12:7': [7, 8], '53:47:0': [2, 3], '55:24:1': [1], '68:45:2': [4], '76:14:3': [3],
};

export function markedOf(gharib: GharibData, marks: GharibWordsData, at: number, { ayah, from, to }: Pick<ReturnType<typeof placeOf>, 'ayah' | 'from' | 'to'>) {
  const decided = WORDS_OF_THE_ANSWER[`${gharib.entries[at][0]}:${ayah}:${from}`];
  if (decided) return decided;
  const words = explainedBy(gharib, marks, at).filter(([of, word]) => of === ayah && word >= from && word <= to).map(([, word]) => word).sort((a, b) => a - b);
  return words.length ? words : Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export function meaningQuestion(gharib: GharibData, marks: GharibWordsData, verses: Verses, asked: number, others: number[], random: Random): ChoiceQuestion {
  const entry = gharib.entries[asked];
  const place = placeOf(entry, verses);
  const marked = markedOf(gharib, marks, asked, place);
  const all = [asked, ...others];
  const explains = Object.fromEntries(others.map(at => {
    const other = placeOf(gharib.entries[at], verses);
    const words = markedOf(gharib, marks, at, other);
    const quote = other.words.slice(words[0], words[words.length - 1] + 1).join(' ');
    return [String(at), { quote, where: `${SURAH_NAMES[gharib.entries[at][0]]} ${num(other.ayah)}` }];
  }));
  return {
    key: `${MEANING}:${asked}`,
    family: MEANING,
    promptArabic: 'ما معنى ما لُوِّن من الآية؟',
    quran: place.words,
    number: place.ayah,
    marked,
    choices: shuffle(all, random).map(at => ({ value: String(at), labelArabic: gharib.meanings[at] })),
    correctAnswer: String(asked),
    ayahKey: place.key,
    look: { view: 'word', key: place.key, word: marked[0] },
    explains,
    sources: [{ book: GHARIB_BOOK, author: 'ابن قتيبة', at: `ص ${num(entry[1])}`, quote: gharib.meanings[asked], words: gharibMeaning(gharib, asked), url: gharibPage({ id: entry[2] }) }],
    evidence: { claimKeys: [] },
  };
}

export const meaningPool = (gharib:GharibData, marks:GharibWordsData, verses:Verses) => gharib.questions.filter(row => !givesAway(meaningQuestion(gharib, marks, verses, row[0], row.slice(1), () => 0))).map(row => row[0]);
