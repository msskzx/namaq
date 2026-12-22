import { fixtureOutputs } from '../graph/buildFixture';
import { appBattlesOutputs } from '../battles/buildAppBattles';
import { landOutputs } from '../battles/buildLand';
import { bayquniyyaOutputs } from '../hadith/buildBayquniyya';
import { fortyOutputs } from '../hadith/buildForty';
import { linkedSahihOutputs } from '../hadith/buildLinkedSahih';
import { sahihaynOutputs } from '../hadith/buildSahihayn';
import { maqayisOutputs } from '../lexicon/buildMaqayis';
import { mukhtarOutputs } from '../lexicon/buildMukhtar';
import { appHadithOutputs } from '../model/buildAppHadith';
import { appPeopleOutputs } from '../model/buildAppPeople';
import { peoplePairsOutputs } from '../model/buildPeoplePairs';
import { quizPoolsOutputs } from '../model/buildQuizPools';
import { tarjamaOutputs } from '../model/buildTarjama';
import { balaghaTermsOutputs } from '../quran/buildBalaghaTerms';
import { branchesOutputs } from '../quran/buildBranches';
import { compareCardsOutputs } from '../quran/buildCompareCards';
import { gharibOutputs } from '../quran/buildGharib';
import { itqanBalaghaOutputs } from '../quran/buildItqanBalagha';
import { kashshafOutputs } from '../quran/buildKashshaf';
import { lemmasOutputs } from '../quran/buildLemmas';
import { mutashabihOutputs } from '../quran/buildMutashabih';
import { mutashabihAnswersOutputs } from '../quran/buildMutashabihAnswers';
import { mutashabihBooksOutputs } from '../quran/buildMutashabihBooks';
import { mutashabihQuotesOutputs } from '../quran/buildMutashabihQuotes';
import { mushafOutputs } from '../quran/buildMushaf';
import { qiraatOutputs } from '../quran/buildQiraat';
import { rahmanSceneOutputs } from '../quran/buildRahmanScene';
import { wordKeysOutputs } from '../quran/buildSimilar';
import { surahTopicsOutputs } from '../quran/buildSurahTopics';
import { tafsirSadiOutputs } from '../quran/buildTafsirSadi';
import { gharibWordsOutputs } from '../quran/gharibWords';
import { umarSceneOutputs } from '../scenes/buildUmarScene';
import { phoneDbOutputs } from '../phone/buildPhoneDb';
import type { Builder } from './manifest';

// see docs/data-pipelines.md

export const BUILDERS: Record<string, Builder> = {
  'quran:mushaf': mushafOutputs,
  'quran:branches': branchesOutputs,
  'quran:gharib': gharibOutputs,
  'quran:gharib-words': gharibWordsOutputs,
  'quran:itqan-balagha': itqanBalaghaOutputs,
  'quran:balagha-terms': balaghaTermsOutputs,
  'quran:qiraat': qiraatOutputs,
  'quran:tafsir': tafsirSadiOutputs,
  'quran:kashshaf': kashshafOutputs,
  'quran:topics': surahTopicsOutputs,
  'quran:lemmas': lemmasOutputs,
  'quran:similar': wordKeysOutputs,
  'quran:mutashabih': mutashabihOutputs,
  'quran:mutashabih-books': mutashabihBooksOutputs,
  'quran:mutashabih-answers': mutashabihAnswersOutputs,
  'quran:mutashabih-quotes': mutashabihQuotesOutputs,
  'quran:compare-cards': compareCardsOutputs,
  'lexicon:mukhtar': mukhtarOutputs,
  'lexicon:maqayis': maqayisOutputs,
  'hadith:bayquniyya': bayquniyyaOutputs,
  'hadith:forty': fortyOutputs,
  'hadith:sahihayn': sahihaynOutputs,
  'quran:rahman-scene': rahmanSceneOutputs,
  'scenes:umar': umarSceneOutputs,
  'model:app-hadith': appHadithOutputs,
  'model:app-people': appPeopleOutputs,
  'model:tarjama': tarjamaOutputs,
  'battles:app': appBattlesOutputs,
  'battles:land': landOutputs,
  'model:people-pairs': peoplePairsOutputs,
  'model:quiz-pools': quizPoolsOutputs,
  'hadith:linked': linkedSahihOutputs,
  'graph:fixture': fixtureOutputs,
  'phone:db': phoneDbOutputs,
};

export const phonePrerequisites = [
  'graph:fixture','model:app-people','model:tarjama','model:people-pairs','model:quiz-pools','battles:app',
  'quran:mushaf','quran:qiraat','quran:tafsir','hadith:sahihayn','hadith:linked','model:app-hadith',
  'lexicon:maqayis','lexicon:mukhtar',
];
