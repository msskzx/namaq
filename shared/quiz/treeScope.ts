import { branchInventory, type BranchPiece } from '../quran/branchInventory';
import type { BranchAyah } from '../quran/branches';
import { matrixOnly } from '../quran/branchVerdicts';
import type { JuzRange } from '../quran/juz';
import { filteredAyat } from '../quran/mutashabih/browse';
import type { TreeGroup } from '../quran/phraseTrees';
import corpus from '../quran/quranText/corpus';
import { REVIEWED } from './reviewed';
import { quizFilters, type TreeScope } from './scopeParams';
import { citationSource, uniqueSources, type QuizSource } from './sources';

export { parseTreeScope, type TreeScope } from './scopeParams';

const idsOf = (piece: BranchPiece) => [piece.id, piece.legacyId, ...(piece.legacyIds ?? []), ...(piece.group?.aliases ?? [])];

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));

export type QuizTree = TreeGroup & { questionKey: string; sources: QuizSource[]; cited?: boolean };

export function quizTrees(range: JuzRange | null = null, scope: TreeScope = {}): QuizTree[] {
  const { categories, relations, differences, cited, ...places } = quizFilters(scope.filters);
  const saved = scope.saved && new Set(scope.saved);
  const pieces = new Map(branchInventory({ categories, relations, differences, cited }, null)
    .filter(piece => !matrixOnly(piece) && (!saved || idsOf(piece).some(id => saved.has(id))))
    .map(piece => [piece.id, piece]));
  const inScope = filteredAyat(ayatByKey(), places, range);
  return REVIEWED.BRANCHES.flatMap(question => {
    const piece = pieces.get(question.group);
    if (!piece || !question.places.every(([key]) => inScope.has(key))) return [];
    const [first, start, end] = question.places[0];
    return [{
      ...piece.phrase,
      questionKey: question.key,
      text: ayatByKey().get(first)!.words.slice(start, end).join(' '),
      occurrences: question.places.map(([key, start, end]) => ({ key, start, end })),
      sources: uniqueSources((piece.group?.citations ?? []).map(citationSource)),
      ...(piece.group?.citations.length ? { cited: true } : {}),
    }];
  });
}
