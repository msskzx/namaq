// see docs/plans/muajam.md
import { wordData } from '../quran/quranData';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { MUKHTAR_BOOK, mukhtarEntry, mukhtarHeading, spelledHeading, mukhtarPage, mukhtarPlace, mukhtarFolded } from '../lexicon/mukhtar';
import { once } from '../once';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { lemmaAt, wrongRoots } from './lexiconRootPool';
import { pool } from './poolReader';

export const LEXICON_ROOT = 'LEXICON_ROOT';
export const LEXICON_ROOT_NAME = 'في أي مادة؟';

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));

const wrongOf = once(() => wrongRoots({ roots: pool('lexicon').roots, heading: mukhtarHeading, folded: mukhtarFolded }));

const placesByAyah = once(() => new Map(pool('lexiconRoot')));
type Place = { key: string; word: number; answer: number };
const placesOf = ({ key }: BranchAyah): Place[] => (placesByAyah().get(key) ?? []).map(([word, answer]) => ({ key, word, answer }));

const inScope = (scope: ChoiceScope) => [...filteredAyat(ayatByKey(), scope.filters, scope.range).values()];

function question({ key, word, answer }: Place, random: Random): ChoiceQuestion {
  const ayah = ayatByKey().get(key)!;
  const wrong = wrongOf()(ayah.words[word], lemmaAt(wordData(), key, word)!.name, answer, `${key}:${word}`);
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
