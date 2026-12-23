import { braidOf, type BraidStrand } from '../quran/braid';
import { type cardReader,type WordsOf, type PairCard, type StoredCards } from '../quran/cardCodec';
import { writtenLinks } from '../quran/compareCardLook';
import { likeness } from '../quran/wordMatch';
import { spoken } from './branchAnswers';
import { levelOf, treeScore, type Difficulty } from './difficulty';
import { type CompareLine, type Tone } from './compareAnswers';
import type {Group} from '../quran/mutashabih/types';
import type {BranchPiece} from '../quran/branchPieces';
export type CitedIn = [group: number, citation: string];
export type CompareEntry = [pair: number, card: string, side: 0 | 1, shown: string, asked: string, level: Difficulty, cited: CitedIn[]];

export function lines(card: PairCard, strands: BraidStrand[]): [CompareLine, CompareLine] {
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

export function blanksOf(strands: BraidStrand[], side: 0 | 1): [number, number][] {
  const blanks: [number, number][] = [];
  let at = 0;
  for (const strand of strands) {
    const words = side === 0 ? strand.a : strand.b;
    if (strand.kind === 'split' && spoken(words.map(word => word.text)).length) blanks.push([at, at + words.length]);
    at += words.length;
  }
  return blanks;
}

function citedFor(pieces:BranchPiece[],a: string, b: string, groupAt: Map<string, number>): CitedIn[] {
  return pieces.filter(piece => piece.keys.includes(a) && piece.keys.includes(b) && piece.group).flatMap(piece => {
    const all = piece.group!.citations;
    const both = all.filter(citation => citation.places.includes(a) && citation.places.includes(b));
    return (both.length ? both : all).map(citation => [groupAt.get(piece.group!.id)!, citation.id] as CitedIn);
  });
}

export function comparePool(stored:StoredCards,wordsOf:WordsOf,pieces:BranchPiece[],groups:Group[],shownCards:ReturnType<typeof cardReader>['shownCards']): CompareEntry[] {
  const entries: CompareEntry[] = [];
  const groupAt = new Map(groups.map((group, at) => [group.id, at]));
  const together = new Set(pieces.flatMap(piece => piece.keys.flatMap(a => piece.keys.map(b => `${a}|${b}`))));
  stored.listed.forEach((pair, at) => {
    for (const card of shownCards(stored, wordsOf, pair.a, pair.b)) {
      if (card.sides.some(side => side.ayat.length !== 1) || !together.has(`${card.sides[0].surah}:${card.sides[0].ayat[0].number}|${card.sides[1].surah}:${card.sides[1].ayat[0].number}`)) continue;
      if (card.many || card.pairs) continue;
      const strands = braidOf(card.sides);
      const [a, b] = lines(card, strands);
      const level = levelOf(treeScore([a.words, b.words]));
      const cited = citedFor(pieces,a.key, b.key, groupAt);
      ([0, 1] as const).forEach(side => {
        if (blanksOf(strands, side).length) entries.push([at, card.id, side, (side ? a : b).key, (side ? b : a).key, level, cited]);
      });
    }
  });
  return entries;
}
