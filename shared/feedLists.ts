import gharib from './data/quran/gharib';
import wordsJson from './data/quran/words.json';
import corpus from './quran/quranText/corpus';
import type { WordsData } from './quran/words';
import { mukhtarOfRoot } from './lexicon/mukhtar';

const words = wordsJson as unknown as WordsData;
const GHARIB_WORDS = 3;
const GHARIB_CHARS = 240;
const SHORT_AYAH = 30;

export const lexiconEntryOf = (text: string) => {
  const roots = [...new Set(text.split('+').map(lemma => words.lemmas[Number(lemma)]?.[2]).filter(Boolean))];
  return roots.length === 1 ? mukhtarOfRoot(roots[0]) : null;
};

export type FeedLists = { gharib: string[]; lexicon: string[] };

export function feedLists(): FeedLists {
  const length = new Map(corpus.ayat.map(ayah => [ayah.key, ayah.words.length]));
  const short = (key: string) => (length.get(key) ?? 0) <= SHORT_AYAH;
  const seen = new Set<number>();
  return {
    gharib: gharib.entries.flatMap((entry, at) => {
      const [[ayah, from, to], ...more] = entry[4];
      return !more.length && to - from < GHARIB_WORDS && entry[3].length <= GHARIB_CHARS && short(`${entry[0]}:${ayah}`) ? [String(at)] : [];
    }),
    lexicon: words.ayat.flatMap((ayat, s) => ayat.flatMap((text, a) => {
      const key = `${s + 1}:${a + 1}`;
      if (!short(key)) return [];
      const word = text.split(' ').findIndex(entry => {
        const found = lexiconEntryOf(entry);
        return !!found && !seen.has(found.at) && !!seen.add(found.at);
      });
      return word < 0 ? [] : [`${key}:${word}`];
    })),
  };
}
