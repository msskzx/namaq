import generated from '../data/quran/compareCards';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { braidOf } from '../quran/braid';
import { byMushaf } from '../quran/growth';
import { shownCards, type StoredCards } from '../quran/compareCards';
import { filteredAyat } from '../quran/mutashabih/browse';
import { byDifficulty } from './difficulty';
import { COMPARE_QUIZ, compareLabel, type CompareAsk } from './compareAnswers';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { shuffle, type Random } from './random';
import { citationSource, mushafSource, uniqueSources } from './sources';
import type { Citation } from '../quran/mutashabih/types';
import { pool } from './poolReader';
import { REVIEWED } from './reviewed';
import { mutashabihGroups } from '../quran/mutashabih/data';
import { lines, blanksOf, type CitedIn, type CompareEntry } from './comparePool';

const stored = generated as unknown as StoredCards;
let ayatMap: Map<string, BranchAyah> | undefined;
const ayatOf = () => (ayatMap ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const wordsOf = (key: string) => ayatOf().get(key)?.words;

const citationsOf = (cited: CitedIn[]): Citation[] => cited.map(([group, id]) => mutashabihGroups()[group].citations.find(citation => citation.id === id)!);

const reviewed = new Set(REVIEWED.COMPARE.map(question => question.key));
const compareKey = (a: string, b: string, asked: string) => `${[a, b].sort(byMushaf).join(' ')} ${asked}`;

function candidates(scope: ChoiceScope, random: Random): CompareEntry[] {
  const inScope = filteredAyat(ayatOf(), scope.filters, scope.range);
  const byCard = new Map<string, CompareEntry[]>();
  for (const entry of pool('compare')) if (reviewed.has(compareKey(entry[3], entry[4], entry[4])) && inScope.has(entry[3]) && inScope.has(entry[4])) byCard.set(entry[1], [...byCard.get(entry[1]) ?? [], entry]);
  return shuffle([...byCard.values()], random).map(ways => ways[Math.floor(random() * ways.length)]);
}

function question([at, id, side, , , , cited]: CompareEntry): ChoiceQuestion {
  const pair = stored.listed[at];
  const card = shownCards(stored, wordsOf, pair.a, pair.b).find(each => each.id === id)!;
  const strands = braidOf(card.sides);
  const [a, b] = lines(card, strands);
  const asked = side ? b : a;
  const ask: CompareAsk = { card: card.id, shown: side ? a : b, asked, blanks: blanksOf(strands, side) };
  return {
    key: `${COMPARE_QUIZ}:${ask.card}:${ask.asked.key}`,
    family: COMPARE_QUIZ,
    promptArabic: `أكمل ${compareLabel(ask.asked.key)} حيث تفترق عن ${compareLabel(ask.shown.key)}، وتكفي من كل فراغ كلمتاه الأوليان.`,
    choices: [],
    correctAnswer: ask.blanks.map(([from, to]) => ask.asked.words.slice(from, to).join(' ')).join(' … '),
    compare: ask,
    look: { view: 'own' },
    sources: [mushafSource(asked.key, ayatOf().get(asked.key)?.page), ...uniqueSources(citationsOf(cited).map(citationSource))],
    evidence: { claimKeys: [] },
  };
}

export const compareQuestions = () => pool('compare').map(entry => ({ key: compareKey(entry[3], entry[4], entry[4]), question: question(entry) }));

export const compareQuiz: ChoiceKind = {
  id: COMPARE_QUIZ,
  name: 'قارن الموضعين',
  party: true,
  questions: (scope, difficulty, random, limit = Infinity) =>
    byDifficulty(candidates(scope, random), difficulty, entry => entry[5]).slice(0, limit).map(question),
  count: scope => candidates(scope, () => 0).length,
};
