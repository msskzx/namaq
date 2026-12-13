import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { fitHandlers, type FitSizes, type OnFit } from './fitReport';

export type { OnFit } from './fitReport';

export const FIT_SHARE = 0.8;

export function useFitReport(onFit?: OnFit) {
  const sizes = useRef<FitSizes>({ frame: 0, content: 0, asked: null });
  return onFit ? fitHandlers(sizes, onFit) : {};
}

export function useFitHeight(start: number) {
  const { height: screen } = useWindowDimensions();
  const most = Math.round(screen * FIT_SHARE);
  const [fitted, setFitted] = useState<number | null>(null);
  const height = Math.min(fitted ?? start, most);
  const shown = useRef(height);
  useLayoutEffect(() => { shown.current = height; });
  const onFit = useCallback((overflow: number | null) => {
    if (overflow === null) { setFitted(null); return false; }
    const wanted = Math.max(1, shown.current + overflow);
    setFitted(wanted);
    const next = Math.min(most, wanted);
    if (next === shown.current) return false;
    shown.current = next;
    return true;
  }, [most]);
  return [height, onFit] as const;
}
