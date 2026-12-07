// see docs/plans/muajam.md
import generated from '../data/quran/words.json';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { corpusWords, type WordsData } from '../quran/words';
import { affixForms, daggerAsAlif, rootLetters } from '../quran/normalize';
import { MUKHTAR_BOOK, mukhtarEntry, mukhtarHeading, spelledHeading, mukhtarOfRoot, mukhtarPage, mukhtarPlace, mukhtarSize, mukhtarFold, mukhtarFolded } from '../lexicon/mukhtar';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { POOLS } from './poolData';

export const LEXICON_ROOT = 'LEXICON_ROOT';
export const LEXICON_ROOT_NAME = 'في أي مادة؟';

const words = generated as unknown as WordsData;
const WRONG = 3;
const WEAK = new Set(['ا', 'و', 'ي', 'ء']);

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));

type Heading = { at: number; letters: string };
export type StoredHead = [at: number, letters: string];
let byPair: Map<string, Heading[]> | undefined;
const pairKey = (a: string, b: string) => (a < b ? a + b : b + a);

export const rootHeads = (): StoredHead[] => Array.from({ length: mukhtarSize() }, (_, at) => {
  const text = mukhtarHeading(at);
  return text ? [[at, rootLetters(text)] as StoredHead] : [];
}).flat();

function heads() {
  if (!byPair) {
    byPair = new Map();
    for (const [at, letters] of POOLS.lexicon.roots) {
      const heading = { at, letters };
      const set = [...new Set(letters)];
      set.forEach((a, i) => set.slice(i + 1).forEach(b => byPair!.set(pairKey(a, b), [...(byPair!.get(pairKey(a, b)) ?? []), heading])));
    }
  }
  return byPair;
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

export const spelledIn = (root: string, surface: string) => {
  let at = 0;
  for (const letter of surface) if (letter === root[at]) at++;
  return at === root.length;
};

const nearAnswer = new Map<number, Heading[]>();
function nearOf(answer: number): Heading[] {
  let found = nearAnswer.get(answer);
  if (!found) {
    const index = heads();
    const right = { at: answer, letters: rootLetters(mukhtarHeading(answer)!) };
    const near = new Map<number, Heading>();
    const set = [...new Set(right.letters)];
    set.forEach((a, i) => set.slice(i + 1).forEach(b => index.get(pairKey(a, b))?.forEach(heading => near.set(heading.at, heading))));
    found = [...near.values()].filter(heading => heading.at !== answer && heading.letters !== right.letters
      && heading.letters.length === right.letters.length && shared(heading.letters, right.letters) >= 2);
    nearAnswer.set(answer, found);
  }
  return found;
}

const SHORTEST_FORM = 3;
export const lexiconWordForms = (word: string, lemma: string) => [...new Set([word, lemma].flatMap(text => affixForms(mukhtarFold(daggerAsAlif(text)))))].filter(form => form.length >= SHORTEST_FORM);

function wrongOf(word: string, lemma: string, answer: number, random: Random | null): number[] {
  const own = new Set(rootLetters(word));
  const forms = lexiconWordForms(word, lemma);
  const near = nearOf(answer).filter(heading => [...heading.letters].every(letter => own.has(letter) || WEAK.has(letter)));
  const shown = new Set([mukhtarHeading(answer)]);
  const picked: number[] = [];
  for (const heading of random ? shuffle(near, random) : near) {
    if (picked.length === WRONG) break;
    const text = mukhtarHeading(heading.at);
    if (shown.has(text) || forms.some(form => mukhtarFolded(heading.at).includes(form))) continue;
    shown.add(text);
    picked.push(heading.at);
  }
  return picked;
}

const enoughs = new Map<string, boolean>();
const enough = (word: string, lemma: string, answer: number) => {
  const id = `${word}:${answer}`;
  let found = enoughs.get(id);
  if (found === undefined) enoughs.set(id, (found = wrongOf(word, lemma, answer, null).length === WRONG));
  return found;
};

type Place = { key: string; word: number; answer: number; lemma: string };

function placeAt(key: string, word: number, text: string, split: string[]): Place | null {
  const lemmas = corpusWords(key, word).flatMap(at => (split[at] ?? '').split('+')).map(lemma => words.lemmas[Number(lemma)]).filter(lemma => lemma?.[2]);
  const roots = [...new Set(lemmas.map(lemma => lemma[2]))];
  if (roots.length !== 1) return null;
  const found = mukhtarOfRoot(roots[0]);
  const heading = found && mukhtarHeading(found.at);
  if (!found || !heading || spelledIn(rootLetters(heading), rootLetters(text))) return null;
  const lemma = lemmas.find(each => each[2] === roots[0])![0];
  return enough(text, lemma, found.at) ? { key, word, answer: found.at, lemma } : null;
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

const inScope = (scope: ChoiceScope) => [...filteredAyat(ayatByKey(), scope.filters, scope.range).values()];

function question({ key, word, answer, lemma }: Place, random: Random): ChoiceQuestion {
  const ayah = ayatByKey().get(key)!;
  const wrong = wrongOf(ayah.words[word], lemma, answer, random);
  const { entry } = mukhtarEntry(answer);
  return {
    key: `${LEXICON_ROOT}:${key}:${word}`,
    family: LEXICON_ROOT,
    promptArabic: 'في أيّ مادة تجد ما لُوِّن من الآية؟',
    quran: ayah.words,
    number: Number(key.split(':')[1]),
    marked: [word],
    choices: shuffle([answer, ...wrong], random).map(at => ({ value: String(at), labelArabic: spelledHeading(mukhtarHeading(at)!) })),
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
    const asked = new Set<number>();
    for (const ayah of shuffle(inScope(scope), random)) {
      if (picked.length >= limit) break;
      const place = shuffle(placesOf(ayah), random).find(each => !asked.has(each.answer));
      if (!place) continue;
      asked.add(place.answer);
      picked.push(question(place, random));
    }
    return picked;
  },
  count: scope => new Set(inScope(scope).flatMap(placesOf).map(place => place.answer)).size,
};
