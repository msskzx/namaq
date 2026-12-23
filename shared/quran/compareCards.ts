import {droppedBranch} from './branchVerdicts';
import {cardReader} from './cardCodec';
export * from './cardCodec';
export const {decodeCards,shownCards}=cardReader(droppedBranch);
