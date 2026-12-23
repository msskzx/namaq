import type { GharibData } from './quran/gharib';
import type { WordsData } from './quran/words';

export function singleRoot(text: string, words: WordsData) {
  const roots = [...new Set(text.split('+').map(lemma => words.lemmas[Number(lemma)]?.[2]).filter(Boolean))];
  return roots.length === 1 ? roots[0] : undefined;
}

const GHARIB_WORDS = 3;
const GHARIB_CHARS = 240;
const SHORT_AYAH = 30;

export type FeedLists = { gharib: string[]; lexicon: string[] };

export function buildFeedLists(gharib: GharibData, length: Map<string, number>, words: WordsData, lookup: (root: string) => number | undefined): FeedLists {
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
        const root = singleRoot(entry, words);
        const found = root && lookup(root);
        return typeof found === 'number' && !seen.has(found) && !!seen.add(found);
      });
      return word < 0 ? [] : [`${key}:${word}`];
    })),
  };
}
