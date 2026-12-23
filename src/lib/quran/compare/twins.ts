import { branchInventory, reviewFilters } from '@shared/quran/branchInventory';
import { compareViews } from '@shared/quran/compareViews';
import type { TwinVerdicts } from '@shared/quran/branchVerdicts';
import { compareVerdicts } from '@/lib/quran/curation/comparePairs';
import {twinRules} from './twinRules';
export {pairKey} from './twinRules';
export function buildTwinVerdicts(verdicts = compareVerdicts, views = compareViews): TwinVerdicts {
  return twinRules(branchInventory(reviewFilters({}), null, true),verdicts,views);
}
