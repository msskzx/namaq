import { useEffect } from 'react';
import { onTouch } from '../touches';
import { useLatest } from './useLatest';

export function useTouched(run: () => void) {
  const latest = useLatest(run);
  useEffect(() => onTouch(() => latest.current()), [latest]);
}
