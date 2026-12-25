import { landOutputs } from '../battles/buildLand';
import { landsOutputs } from '../battles/buildLands';
import { orderOutputs } from '../battles/buildOrder';
import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { balaghaTermsOutputs } from '../quran/buildBalaghaTerms';
import { compareCardsOutputs } from '../quran/buildCompareCards';
import { gharibOutputs } from '../quran/buildGharib';
import { itqanBalaghaOutputs } from '../quran/buildItqanBalagha';
import { kashshafOutputs } from '../quran/buildKashshaf';
import { mutashabihAnswersOutputs } from '../quran/buildMutashabihAnswers';
import { mutashabihBooksOutputs } from '../quran/buildMutashabihBooks';
import { mutashabihQuotesOutputs } from '../quran/buildMutashabihQuotes';
import { prophetStoriesOutputs } from '../quran/buildProphetStories';
import { surahTopicsOutputs } from '../quran/buildSurahTopics';
import type { Builder } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, Builder> = {
  'quran:gharib': gharibOutputs,
  'quran:itqan-balagha': itqanBalaghaOutputs,
  'quran:balagha-terms': balaghaTermsOutputs,
  'quran:kashshaf': kashshafOutputs,
  'quran:topics': surahTopicsOutputs,
  'quran:mutashabih-books': mutashabihBooksOutputs,
  'quran:mutashabih-answers': mutashabihAnswersOutputs,
  'quran:mutashabih-quotes': mutashabihQuotesOutputs,
  'quran:compare-cards': compareCardsOutputs,
  'quran:prophet-stories': prophetStoriesOutputs,
  'hadith:bayquniyya': bayquniyyaOutputs,
  'battles:land': landOutputs,
  'battles:lands': landsOutputs,
  'battles:order': orderOutputs,
};
