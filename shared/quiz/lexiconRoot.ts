// see docs/plans/muajam.md
import generated from '../data/quran/words.json';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { corpusWords, type WordsData } from '../quran/words';
import { rootLetters } from '../quran/normalize';
import { MUKHTAR_BOOK, mukhtarEntry, mukhtarHeading, mukhtarOfRoot, mukhtarPage, mukhtarPlace, mukhtarSize, mukhtarFold, mukhtarFolded } from '../lexicon/mukhtar';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';

export const LEXICON_ROOT = 'LEXICON_ROOT';
export const LEXICON_ROOT_NAME = 'في أي مادة؟';

const words = generated as unknown as WordsData;
const WRONG = 3;
const WEAK = new Set(['ا', 'و', 'ي', 'ء']);
const letters = rootLetters;

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));

type Heading = { at: number; text: string; letters: string };
let headings: Heading[] | undefined;
let byPair: Map<string, Heading[]> | undefined;
const pairKey = (a: string, b: string) => (a < b ? a + b : b + a);

function heads() {
  if (!headings) {
    headings = Array.from({ length: mukhtarSize() }, (_, at) => {
      const text = mukhtarHeading(at);
      return text ? [{ at, text, letters: letters(text) }] : [];
    }).flat();
    byPair = new Map();
    for (const heading of headings) {
      const set = [...new Set(heading.letters)];
      set.forEach((a, i) => set.slice(i + 1).forEach(b => byPair!.set(pairKey(a, b), [...(byPair!.get(pairKey(a, b)) ?? []), heading])));
    }
  }
  return { headings, byPair: byPair! };
}


const shared = (a: string, b: string) => {
  const left = [...b];
  return [...a].filter(letter => {
    const at = left.indexOf(letter);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  }).length;
};

const spelledIn = (root: string, surface: string) => {
  let at = 0;
  for (const letter of surface) if (letter === root[at]) at++;
  return at === root.length;
};

const nearAnswer = new Map<number, Heading[]>();
function nearOf(answer: number): Heading[] {
  let found = nearAnswer.get(answer);
  if (!found) {
    const { headings: all, byPair: index } = heads();
    const right = all.find(heading => heading.at === answer)!;
    const near = new Map<number, Heading>();
    const set = [...new Set(right.letters)];
    set.forEach((a, i) => set.slice(i + 1).forEach(b => index.get(pairKey(a, b))?.forEach(heading => near.set(heading.at, heading))));
    found = [...near.values()].filter(heading => heading.at !== answer && heading.letters !== right.letters
      && heading.letters.length === right.letters.length && shared(heading.letters, right.letters) >= 2);
    nearAnswer.set(answer, found);
  }
  return found;
}

function wrongOf(word: string, answer: number, random: Random | null): number[] {
  const own = new Set(letters(word));
  const bare = mukhtarFold(word).replace(/^(?:و|ف)?(?:ال)?/, '');
  const near = nearOf(answer).filter(heading => [...heading.letters].every(letter => own.has(letter) || WEAK.has(letter)));
  const picked: number[] = [];
  for (const heading of random ? shuffle(near, random) : near) {
    if (picked.length === WRONG) break;
    if (!mukhtarFolded(heading.at).includes(bare)) picked.push(heading.at);
  }
  return picked;
}

const enoughs = new Map<string, boolean>();
const enough = (word: string, answer: number) => {
  const id = `${word}:${answer}`;
  let found = enoughs.get(id);
  if (found === undefined) enoughs.set(id, (found = wrongOf(word, answer, null).length === WRONG));
  return found;
};

type Place = { key: string; word: number; answer: number };

function placeAt(key: string, word: number, text: string, split: string[]): Place | null {
  const roots = [...new Set(corpusWords(key, word).flatMap(at => (split[at] ?? '').split('+')).map(lemma => words.lemmas[Number(lemma)]?.[2]).filter(Boolean))];
  if (roots.length !== 1) return null;
  const found = mukhtarOfRoot(roots[0]);
  const heading = found && mukhtarHeading(found.at);
  if (!found || !heading || spelledIn(letters(heading), letters(text))) return null;
  return enough(text, found.at) ? { key, word, answer: found.at } : null;
}

const placesByAyah = new Map<string, Place[]>();
const placesOf = (ayah: BranchAyah) => {
  let found = placesByAyah.get(ayah.key);
  if (!found) {
    const [surah, at] = ayah.key.split(':').map(Number);
    const split = words.ayat[surah - 1]?.[at - 1]?.split(' ') ?? [];
    placesByAyah.set(ayah.key, (found = ayah.words.flatMap((text, word) => placeAt(ayah.key, word, text, split) ?? [])));
  }
  return found;
};

const candidates = (scope: ChoiceScope) => [...filteredAyat(ayatByKey(), scope.filters, scope.range).values()].flatMap(placesOf);

function question({ key, word, answer }: Place, random: Random): ChoiceQuestion {
  const ayah = ayatByKey().get(key)!;
  const wrong = wrongOf(ayah.words[word], answer, random);
  const { entry } = mukhtarEntry(answer);
  return {
    key: `${LEXICON_ROOT}:${key}:${word}`,
    family: LEXICON_ROOT,
    promptArabic: 'في أيّ مادة تجد ما لُوِّن من الآية؟',
    quran: ayah.words,
    number: Number(key.split(':')[1]),
    marked: [word],
    choices: shuffle([answer, ...wrong], random).map(at => ({ value: String(at), labelArabic: mukhtarHeading(at)! })),
    correctAnswer: String(answer),
    ayahKey: key,
    look: { view: 'word', key, word },
    sources: [{ book: MUKHTAR_BOOK, author: 'الرازي', at: mukhtarPlace(entry), url: mukhtarPage(entry) }],
    sourceAhead: true,
    evidence: { claimKeys: [] },
  };
}

export const lexiconRootQuiz: ChoiceKind = {
  id: LEXICON_ROOT,
  name: LEXICON_ROOT_NAME,
  party: true,
  questions: (scope, _difficulty, random, limit = Infinity) => {
    const picked: ChoiceQuestion[] = [];
    const asked = new Set<string>();
    for (const place of shuffle(candidates(scope), random)) {
      if (picked.length >= limit) break;
      if (asked.has(place.key) || asked.has(String(place.answer))) continue;
      asked.add(place.key).add(String(place.answer));
      picked.push(question(place, random));
    }
    return picked;
  },
  count: scope => candidates(scope).length,
};
