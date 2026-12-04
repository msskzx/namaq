import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { fortyOutputs } from '../hadith/buildForty';
import type { Outputs } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, () => Outputs> = {
  'hadith:bayquniyya': bayquniyyaOutputs,
  'hadith:forty': fortyOutputs,
};
