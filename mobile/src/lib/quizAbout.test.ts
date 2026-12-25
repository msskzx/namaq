import { expect, it } from 'vitest';
import { seededRandom } from '@shared/quiz/feedQuiz';
import { DEFAULT_SOLO, SOLO_KINDS, startSolo } from './quiz';
import { quizAbout } from './quizAbout';

it('a result row names what its question was about, in every kind that asks about one thing', () => {
  const nameless = SOLO_KINDS.filter(kind => {
    const { questions } = startSolo({ ...DEFAULT_SOLO, kinds: [kind], length: 10 }, seededRandom(7));
    return !questions.length || !questions.every(quizAbout);
  });
  expect(nameless).toEqual(['LEXICON_NO_SINGULAR']);
});
