import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { fortyOutputs } from '../hadith/buildForty';
import { maqayisOutputs } from '../lexicon/buildMaqayis';
import { mukhtarOutputs } from '../lexicon/buildMukhtar';
import { balaghaTermsOutputs } from '../quran/buildBalaghaTerms';
import { branchesOutputs } from '../quran/buildBranches';
import { gharibOutputs } from '../quran/buildGharib';
import { itqanBalaghaOutputs } from '../quran/buildItqanBalagha';
import { lemmasOutputs } from '../quran/buildLemmas';
import { mushafOutputs } from '../quran/buildMushaf';
import { mutashabihOutputs } from '../quran/buildMutashabih';
import { qiraatOutputs } from '../quran/buildQiraat';
import { wordKeysOutputs } from '../quran/buildSimilar';
import { surahTopicsOutputs } from '../quran/buildSurahTopics';
import { tafsirSadiOutputs } from '../quran/buildTafsirSadi';
import { gharibWordsOutputs } from '../quran/gharibWords';
import type { Outputs } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, () => Outputs> = {
  'quran:mushaf': mushafOutputs,
  'quran:branches': branchesOutputs,
  'quran:gharib': gharibOutputs,
  'quran:gharib-words': gharibWordsOutputs,
  'quran:itqan-balagha': itqanBalaghaOutputs,
  'quran:balagha-terms': balaghaTermsOutputs,
  'quran:qiraat': qiraatOutputs,
  'quran:tafsir': tafsirSadiOutputs,
  'quran:topics': surahTopicsOutputs,
  'quran:lemmas': lemmasOutputs,
  'quran:mutashabih': mutashabihOutputs,
  'quran:similar': wordKeysOutputs,
  'lexicon:mukhtar': mukhtarOutputs,
  'lexicon:maqayis': maqayisOutputs,
  'hadith:bayquniyya': bayquniyyaOutputs,
  'hadith:forty': fortyOutputs,
};
