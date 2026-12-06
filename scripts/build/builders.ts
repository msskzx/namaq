import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { fortyOutputs } from '../hadith/buildForty';
import { maqayisOutputs } from '../lexicon/buildMaqayis';
import { mukhtarOutputs } from '../lexicon/buildMukhtar';
import type { Outputs } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, () => Outputs> = {
  'hadith:bayquniyya': bayquniyyaOutputs,
  'hadith:forty': fortyOutputs,
  'lexicon:maqayis': maqayisOutputs,
  'lexicon:mukhtar': mukhtarOutputs,
};
