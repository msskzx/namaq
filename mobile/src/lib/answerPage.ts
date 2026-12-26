import type { QuizTopic } from '@shared/quiz/settings';
import type { SoloRun } from './quiz';
import { goTo } from './ways';

const answered = new Map<string, { kind: QuizTopic; run: SoloRun }>();

export const answeredRun = (id: string) => answered.get(id);

export function openAnswerPage(kind: QuizTopic, run: SoloRun) {
  const id = `${kind}:${run.questions[0].key}`;
  answered.set(id, { kind, run });
  goTo({ pathname: '/quiz-answer', params: { id } });
}
