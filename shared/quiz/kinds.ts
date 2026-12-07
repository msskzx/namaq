import type { ChoiceKind } from './choiceKinds';
import type { QuizTopic } from './settings';
import { compareQuiz } from './compareQuiz';
import { meaningQuiz } from './meaning';
import { lexiconRootQuiz } from './lexiconRoot';
import { termQuiz } from './balaghaTermQuiz';
import { balaghaQuiz, irabQuiz, qiraatQuiz, qiraatWhoQuiz, tafsirQuiz } from './ayahQuizzes';
import { ayahEnds, surahOpenings } from './pageKinds';
import { reciteSnippet } from './reciteSnippet';
import { siraQuiz } from './sira';
import { hadithChainQuiz, hadithCompleteQuiz, hadithNarratorQuiz } from './hadith';
import { sahihKitabQuiz } from './sahih';
import { adhkarCompleteQuiz } from './adhkar';
import { atlasWhereQuiz } from './atlas';
import { bayquniyyaComplete } from './bayquniyya';
import { lexiconOppositeQuiz, lexiconThingQuiz } from './lexiconPairs';
import { prophetNamesQuiz, tarajimKunya, tarajimLaqab, tarajimNasab, tarajimTie, tarajimVirtue } from './tarajim';
import { tarajimLife } from './life';
import { tarajimNasabFill } from './nasabFill';
import { tuhfaComplete, tuhfaNext, tuhfaRule } from './tuhfa';
import { whichSurah } from './whichSurah';
import { surahOrderJuzQuiz, surahOrderQuiz } from './surahOrderQuiz';
import { surahAimQuiz } from './surahAimQuiz';
import { prophetStoryQuiz } from './prophetStory';

export const CHOICE_KINDS: ChoiceKind[] = [compareQuiz, whichSurah, surahOrderQuiz, surahOrderJuzQuiz, surahAimQuiz, reciteSnippet, surahOpenings, ayahEnds, meaningQuiz, lexiconRootQuiz, tafsirQuiz, balaghaQuiz, termQuiz, irabQuiz, qiraatQuiz, qiraatWhoQuiz, tuhfaComplete, tuhfaNext, tuhfaRule, tarajimNasab, tarajimNasabFill, tarajimVirtue, tarajimTie, tarajimLife, tarajimLaqab, tarajimKunya, prophetNamesQuiz, prophetStoryQuiz, siraQuiz, hadithNarratorQuiz, hadithCompleteQuiz, hadithChainQuiz, sahihKitabQuiz, adhkarCompleteQuiz, atlasWhereQuiz, bayquniyyaComplete, lexiconOppositeQuiz, lexiconThingQuiz];

export const choiceKind = (topic: QuizTopic) => CHOICE_KINDS.find(kind => kind.id === topic);
