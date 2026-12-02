import { fortyOutputs } from '../hadith/buildForty';
import type { Outputs } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, () => Outputs> = {
  'hadith:forty': fortyOutputs,
};
