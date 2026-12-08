export const QUIZ_TOPICS = ['PEOPLE', 'BATTLES', 'RELATIONSHIPS', 'AYAT', 'EVENTS', 'PERSON_CIRCLE', 'BRANCHES', 'SURAH', 'ORDER', 'ORDER_JUZ', 'SURAH_AIM', 'RECITE', 'COMPARE', 'OPENINGS', 'ENDS', 'TUHFA_COMPLETE', 'TUHFA_NEXT', 'TUHFA_RULE', 'MEANING', 'LEXICON_ROOT', 'TAFSIR', 'BALAGHA', 'IRAB', 'QIRAAT', 'QIRAAT_WHO', 'TERM', 'TARAJIM_NASAB', 'TARAJIM_NASAB_FILL', 'TARAJIM_VIRTUE', 'TARAJIM_TIE', 'TARAJIM_LIFE', 'TARAJIM_LAQAB', 'TARAJIM_KUNYA', 'PROPHET_NAMES', 'PROPHET_STORY', 'SIRA', 'HADITH_NARRATOR', 'HADITH_COMPLETE', 'HADITH_CHAIN', 'SAHIH_KITAB', 'ADHKAR_COMPLETE', 'ATLAS_WHERE', 'BAYQUNIYYA_COMPLETE', 'LEXICON_OPPOSITE', 'LEXICON_THING', 'LEXICON_MEANING', 'LEXICON_SAME', 'LEXICON_NO_SINGULAR', 'LEXICON_VOWEL', 'LEXICON_PLURAL'] as const;
export type QuizTopic = (typeof QUIZ_TOPICS)[number];

const MERGED_TOPICS: Partial<Record<QuizTopic, QuizTopic>> = { ORDER_JUZ: 'ORDER' };
export const currentTopics = (topics: readonly QuizTopic[]): QuizTopic[] => [...new Set(topics.map(topic => MERGED_TOPICS[topic] ?? topic))];
export type QuizTopics = readonly QuizTopic[];

export const CHOICE_TOPICS = ['COMPARE', 'SURAH', 'ORDER', 'SURAH_AIM', 'RECITE', 'OPENINGS', 'ENDS', 'MEANING', 'LEXICON_ROOT', 'TAFSIR', 'BALAGHA', 'IRAB', 'QIRAAT', 'QIRAAT_WHO', 'TERM', 'TUHFA_COMPLETE', 'TUHFA_NEXT', 'TUHFA_RULE', 'TARAJIM_NASAB', 'TARAJIM_NASAB_FILL', 'TARAJIM_VIRTUE', 'TARAJIM_TIE', 'TARAJIM_LIFE', 'TARAJIM_LAQAB', 'TARAJIM_KUNYA', 'PROPHET_NAMES', 'PROPHET_STORY', 'SIRA', 'HADITH_NARRATOR', 'HADITH_COMPLETE', 'HADITH_CHAIN', 'SAHIH_KITAB', 'ADHKAR_COMPLETE', 'ATLAS_WHERE', 'BAYQUNIYYA_COMPLETE', 'LEXICON_OPPOSITE', 'LEXICON_THING', 'LEXICON_MEANING', 'LEXICON_SAME', 'LEXICON_NO_SINGULAR', 'LEXICON_VOWEL', 'LEXICON_PLURAL'] as const satisfies readonly QuizTopic[];
export const WRITTEN_TOPICS: readonly QuizTopic[] = ['RECITE', 'OPENINGS', 'ENDS'];
export const PAGE_TOPICS: readonly QuizTopic[] = ['SURAH', 'RECITE', 'OPENINGS', 'ENDS'];
export const RANGED_TOPICS: readonly QuizTopic[] = ['BRANCHES', 'SURAH', 'ORDER', 'SURAH_AIM', 'RECITE', 'COMPARE', 'OPENINGS', 'ENDS', 'MEANING', 'LEXICON_ROOT', 'TAFSIR', 'BALAGHA', 'IRAB', 'QIRAAT', 'QIRAAT_WHO', 'PROPHET_STORY'];

export const QUIZ_LENGTHS = [5, 10, 20, 30, 40, 50] as const;
export type QuizLength = (typeof QUIZ_LENGTHS)[number];

// see docs/quiz-ayah-branches.md
export const QUIZ_LEAVES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const DEFAULT_LEAVES = 3;
export const parseLeaves = (value: string | null) => {
  const n = Number(value);
  return (QUIZ_LEAVES as readonly number[]).includes(n) ? n : DEFAULT_LEAVES;
};
