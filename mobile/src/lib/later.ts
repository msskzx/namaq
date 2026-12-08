import type { AppHadith } from '@shared/hadith';
import type { FeedCardKind, Interest } from '@shared/interests';
import type { QuizTopic } from '@shared/quiz/settings';

// see docs/release-plan.md
export const LATER_CARDS: readonly FeedCardKind[] = ['isnad', 'prophets', 'event'];
export const LATER_QUIZZES: readonly QuizTopic[] = ['HADITH_CHAIN'];
export const LATER_BOOKS: readonly string[] = ['فتح الباري بشرح صحيح البخاري'];

export const LATER_PAGES: readonly string[] = ['/prophets'];

export const nowPage = (route: string) => !LATER_PAGES.includes(route);

export const nowQuiz = (kind: string) => !(LATER_QUIZZES as readonly string[]).includes(kind);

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
