import type { AppHadith } from '@shared/hadith';
import type { FeedCardKind, Interest } from '@shared/interests';
import type { QuizTopic } from '@shared/quiz/settings';
import { REVIEWED_KINDS } from '@shared/quiz/reviewedKinds';

// see docs/release-plan.md
export const LATER_CARDS: readonly FeedCardKind[] = ['isnad', 'event'];
export const LATER_QUIZZES: readonly QuizTopic[] = ['HADITH_CHAIN'];
export const LATER_BOOKS: readonly string[] = ['فتح الباري بشرح صحيح البخاري'];

// see docs/reviewed-quiz-questions.md
const everyQuestion = () => process.env.EXPO_PUBLIC_ALL_QUESTIONS === '1' || process.env.NODE_ENV === 'development';

export const nowQuiz = (kind: string) => !(LATER_QUIZZES as readonly string[]).includes(kind) && (everyQuestion() || (REVIEWED_KINDS as readonly string[]).includes(kind));

export const forPhone = (interest: Interest): Interest => ({
  ...interest,
  cards: interest.cards.filter(kind => !LATER_CARDS.includes(kind)),
  quizzes: interest.quizzes.filter(nowQuiz),
});

export function phoneHadith(hadith: AppHadith): AppHadith {
  const units = hadith.units.filter(unit => !LATER_BOOKS.includes(unit.book));
  const kept = new Set(units.map(unit => unit.id));
  return {
    ...hadith,
    units: units.map(unit => ({
      ...unit,
      explains: unit.explains.filter(item => kept.has(item.unit)),
      explainedBy: unit.explainedBy.filter(item => kept.has(item.unit)),
      sameEvent: unit.sameEvent.filter(item => kept.has(item.unit) && !LATER_BOOKS.includes(item.source)),
    })),
  };
}
