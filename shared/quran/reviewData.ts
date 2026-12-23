import verdicts from '../data/quran/branchVerdicts.json';
import type { BranchVerdicts } from './branchRules';

export const reviewData = () => verdicts.trees as BranchVerdicts;
