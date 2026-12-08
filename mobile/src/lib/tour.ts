import type { BranchPiece } from '@shared/quran/branchInventory';
import { tourPieceIn } from '@shared/quran/tour';
import { treeList } from './branches';
import { nowPage } from './later';

export { TOUR_AYAH, TOUR_TREE } from '@shared/quran/tour';

const STEPS = ['matrix', 'tree', 'timeline', 'recite'] as const;
export const TOUR_STEPS = STEPS.filter(step => step !== 'timeline' || nowPage('/prophets'));

export const RECITE_PAGE = 604;
export const RECITE_AYAH = '112:1';
export type TourStep = 'opening' | (typeof STEPS)[number];

export const tourPiece = (): BranchPiece | undefined => tourPieceIn(treeList());
