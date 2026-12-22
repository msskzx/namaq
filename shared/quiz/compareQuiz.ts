import generated from '../data/quran/compareCards';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { braidOf, type BraidStrand } from '../quran/braid';
import { shownCards, type PairCard, type StoredCards } from '../quran/compareCards';
import { writtenLinks } from '../quran/compareCardLook';
import { filteredAyat } from '../quran/mutashabih/browse';
import { branchInventory } from '../quran/branchInventory';
import { QUIZ_CATEGORIES } from './scopeParams';
import { likeness } from '../quran/wordMatch';
import { spoken } from './branchAnswers';
import { byDifficulty, levelOf, treeScore, type Difficulty } from './difficulty';
import { COMPARE_QUIZ, compareLabel, type CompareAsk, type CompareLine, type Tone } from './compareAnswers';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { shuffle, type Random } from './random';
import { citationSource, mushafSource, uniqueSources } from './sources';
import type { Citation } from '../quran/mutashabih/types';
import { POOLS } from './poolData';
import { mutashabihGroups } from '../quran/mutashabih/data';


export type CitedIn = [group: number, citation: string];
export type CompareEntry = [pair: number, card: string, side: 0 | 1, shown: string, asked: string, level: Difficulty, cited: CitedIn[]];

const stored = generated as unknown as StoredCards;
let ayatMap: Map<string, BranchAyah> | undefined;
const ayatOf = () => (ayatMap ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const wordsOf = (key: string) => ayatOf().get(key)?.words;
const quizPieces = () => branchInventory({ categories: QUIZ_CATEGORIES }, null);

function lines(card: PairCard, strands: BraidStrand[]): [CompareLine, CompareLine] {
  const written = writtenLinks(card);
  const tones: [Tone[], Tone[]] = [[], []];
  for (const strand of strands) {
    const sides = [strand.a, strand.b];
    sides.forEach((words, side) => words.forEach((word, i) => tones[side].push(strand.kind === 'shared'
      ? likeness([word.text, sides[1 - side][i].text])
      : word.moved || (word.mark?.kind === 'exact' && word.mark.link && written.has(word.mark.link)) ? 'written' : word.mark?.kind)));
  }
  return card.sides.map((side, i) => ({ key: `${side.surah}:${side.ayat[0].number}`, words: side.ayat[0].words, tones: tones[i] })) as [CompareLine, CompareLine];
}

function blanksOf(strands: BraidStrand[], side: 0 | 1): [number, number][] {
  const blanks: [number, number][] = [];
  let at = 0;
  for (const strand of strands) {
    const words = side === 0 ? strand.a : strand.b;
    if (strand.kind === 'split' && spoken(words.map(word => word.text)).length) blanks.push([at, at + words.length]);
    at += words.length;
  }
  return blanks;
}

function citedFor(a: string, b: string, groupAt: Map<string, number>): CitedIn[] {
  return quizPieces().filter(piece => piece.keys.includes(a) && piece.keys.includes(b) && piece.group).flatMap(piece => {
    const all = piece.group!.citations;
    const both = all.filter(citation => citation.places.includes(a) && citation.places.includes(b));
    return (both.length ? both : all).map(citation => [groupAt.get(piece.group!.id)!, citation.id] as CitedIn);
  });
}

const citationsOf = (cited: CitedIn[]): Citation[] => cited.map(([group, id]) => mutashabihGroups()[group].citations.find(citation => citation.id === id)!);

export function compareEntries(): CompareEntry[] {
  const entries: CompareEntry[] = [];
  const groupAt = new Map(mutashabihGroups().map((group, at) => [group.id, at]));
  const together = new Set(quizPieces().flatMap(piece => piece.keys.flatMap(a => piece.keys.map(b => `${a}|${b}`))));
  stored.listed.forEach((pair, at) => {
    for (const card of shownCards(stored, wordsOf, pair.a, pair.b)) {
      if (card.sides.some(side => side.ayat.length !== 1) || !together.has(`${card.sides[0].surah}:${card.sides[0].ayat[0].number}|${card.sides[1].surah}:${card.sides[1].ayat[0].number}`)) continue;
      if (card.many || card.pairs) continue;
      const strands = braidOf(card.sides);
      const [a, b] = lines(card, strands);
      const level = levelOf(treeScore([a.words, b.words]));
      const cited = citedFor(a.key, b.key, groupAt);
      ([0, 1] as const).forEach(side => {
        if (blanksOf(strands, side).length) entries.push([at, card.id, side, (side ? a : b).key, (side ? b : a).key, level, cited]);
      });
    }
  });
  return entries;
}

const ENTRIES = POOLS.compare;

function candidates(scope: ChoiceScope, random: Random): CompareEntry[] {
  const inScope = filteredAyat(ayatOf(), scope.filters, scope.range);
  const byCard = new Map<string, CompareEntry[]>();
  for (const entry of ENTRIES) if (inScope.has(entry[3]) && inScope.has(entry[4])) byCard.set(entry[1], [...byCard.get(entry[1]) ?? [], entry]);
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

export const compareQuiz: ChoiceKind = {
  id: COMPARE_QUIZ,
  name: 'قارن الموضعين',
  party: true,
  questions: (scope, difficulty, random, limit = Infinity) =>
    byDifficulty(candidates(scope, random), difficulty, entry => entry[5]).slice(0, limit).map(question),
  count: scope => candidates(scope, () => 0).length,
};
