import type { FeedCardKind, Interest } from '@shared/interests';
import type { QuizTopic } from '@shared/quiz/settings';

// see docs/release-plan.md
export const LATER_CARDS: readonly FeedCardKind[] = ['isnad'];
export const LATER_QUIZZES: readonly QuizTopic[] = ['HADITH_CHAIN'];

export const nowQuiz = (kind: string) => !(LATER_QUIZZES as readonly string[]).includes(kind);

export const forPhone = (interest: Interest): Interest => ({
  ...interest,
  cards: interest.cards.filter(kind => !LATER_CARDS.includes(kind)),
  quizzes: interest.quizzes.filter(nowQuiz),
});
