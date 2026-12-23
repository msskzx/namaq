import twinData from '../data/quran/twinVerdicts.json';
import {branchRules,branchVerdicts,type BranchVerdicts,type TwinVerdicts} from './branchRules';
export * from './branchRules';
export const twinVerdicts = (twinData as { twins: TwinVerdicts }).twins;
export const {twinOf,branchVerdictFor,droppedBranch,matrixOnly,idsOf}=branchRules(twinVerdicts);
type Identified=Parameters<typeof idsOf>[0];
export const ownAyatOnly = (piece: Identified, verdicts: BranchVerdicts = branchVerdicts()) => branchVerdictFor(piece, verdicts)?.ayat === 'own';

export const twoAyat = (piece: Identified, verdicts: BranchVerdicts = branchVerdicts()) => branchVerdictFor(piece, verdicts)?.ayat === 'two';
