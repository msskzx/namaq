import type { PairCard } from '@shared/quran/compareCards';
import { BOTH_KINDS_LIST, branchList } from './branchList';
import { cardsFor, compareTargetsOfAyah, focusIndex } from './compare';

export const PREVIEW_MAX = 10;

export function treePiecesOfAyah(key: string) {
  return branchList({ ...BOTH_KINDS_LIST, ayah: key }).slice(0, PREVIEW_MAX);
}

export function pairsOfAyah(key: string): PairCard[] {
  return compareTargetsOfAyah(key).slice(0, PREVIEW_MAX).flatMap(target => {
    const cards = cardsFor(target.lead, target.other);
    return cards[focusIndex(cards, [key, `${target.other}:${target.ayat[1]}`])] ?? [];
  });
}
