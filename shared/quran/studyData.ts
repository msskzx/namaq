import { MUSHAF } from '../data/quran/mushaf';
import trees from '../data/quran/trees.json';
import type { QuranBranches } from './phoneQuran';

export const printedPages = () => MUSHAF;
export const branchData = () => trees as unknown as QuranBranches;
