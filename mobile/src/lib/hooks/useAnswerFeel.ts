import { useRef } from 'react';
import { feelAnswer } from '../haptics';
import { useOnChange } from './useOnChange';

export function useAnswerFeel(answered: boolean, right: boolean) {
  const was = useRef(answered);
  useOnChange([answered], () => {
    if (answered && !was.current) feelAnswer(right);
    was.current = answered;
  });
}
