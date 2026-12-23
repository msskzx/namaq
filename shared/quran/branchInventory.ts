import corpus from './quranText/corpus';
import { mutashabihGroups } from './mutashabih/data';
import type { JuzRange } from './juz';
import { droppedBranch } from './branchVerdicts';
import { ALL_KINDS,searchSharedPhrases } from './branchSearch';
import type { GroupFilters } from './mutashabih/browse';
import {pieceInventory,distinctBranchPieces,reviewFilters,REVIEW_MAX,type BranchPiece} from './branchPieces';
export * from './branchPieces';
export const branchInventory=pieceInventory(corpus,mutashabihGroups,droppedBranch);
export const reviewPool = (filters: GroupFilters = {}, range: JuzRange | null = null): BranchPiece[] =>
  branchInventory(reviewFilters(filters), range, true).filter(piece => piece.keys.length <= REVIEW_MAX);

export const OUTSIDE_SUGGESTIONS = 5;

export function outsideMatches(query: string, shown: BranchPiece[], limit = OUTSIDE_SUGGESTIONS): BranchPiece[] {
  if (!query.trim()) return [];
  const seen = new Set(shown.flatMap(piece => [piece.id, piece.legacyId, ...(piece.legacyIds ?? []), ...(piece.group?.aliases ?? [])]));
  const places = (piece: BranchPiece) => [...piece.keys].sort().join(',');
  const shownPlaces = new Set(shown.map(places));
  const hidden = (piece: BranchPiece) => !shownPlaces.has(places(piece)) && ![piece.id, piece.legacyId, ...(piece.legacyIds ?? []), ...(piece.group?.aliases ?? [])].some(id => seen.has(id));
  return distinctBranchPieces(searchSharedPhrases(branchInventory({ categories: ALL_KINDS }, null), query)).filter(hidden).slice(0, limit);
}
