import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { fitContent, fitFrame, type FitSizes, type OnFit } from './fitReport';

export type { OnFit } from './fitReport';

export const FIT_SHARE = 0.8;

export function useFitReport(onFit?: OnFit) {
  const sizes = useRef<FitSizes>({ frame: 0, content: 0, asked: null });
  if (!onFit) return {};
  return {
    onLayout: (event: LayoutChangeEvent) => fitFrame(sizes.current, event.nativeEvent.layout.height, onFit),
    onContentSizeChange: (_width: number, height: number) => fitContent(sizes.current, height, onFit),
  };
}

export function useFitHeight(start: number, share = FIT_SHARE) {
  const { height: screen } = useWindowDimensions();
  const most = Math.round(screen * share);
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
