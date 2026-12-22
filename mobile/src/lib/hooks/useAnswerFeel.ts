import { useRef } from 'react';
import { feelAnswer } from '../haptics';
import { hearAnswer } from '../quizSounds';
import { useOnChange } from './useOnChange';

export function answerFeedback(right: boolean) {
  feelAnswer(right);
  hearAnswer(right);
}

export function useAnswerFeel(answered: boolean, right: boolean) {
  const was = useRef(answered);
  useOnChange([answered], () => {
    if (answered && !was.current) answerFeedback(right);
    was.current = answered;
  });
}
