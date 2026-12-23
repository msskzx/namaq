import { landOutputs } from '../battles/buildLand';
import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { balaghaTermsOutputs } from '../quran/buildBalaghaTerms';
import { compareCardsOutputs } from '../quran/buildCompareCards';
import { gharibOutputs } from '../quran/buildGharib';
import { itqanBalaghaOutputs } from '../quran/buildItqanBalagha';
import { kashshafOutputs } from '../quran/buildKashshaf';
import { mutashabihAnswersOutputs } from '../quran/buildMutashabihAnswers';
import { mutashabihBooksOutputs } from '../quran/buildMutashabihBooks';
import { mutashabihQuotesOutputs } from '../quran/buildMutashabihQuotes';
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
  'hadith:bayquniyya': bayquniyyaOutputs,
  'battles:land': landOutputs,
};
