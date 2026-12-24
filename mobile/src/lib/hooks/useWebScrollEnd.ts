import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Platform, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

export const SCROLL_QUIET_MS = 150;
const EDGE_SLACK = 1;
const sideways = ({ contentOffset }: NativeScrollEvent) => contentOffset.x;

export const onPageEdge = (offset: number, pageWidth: number) => {
  if (pageWidth <= 0) return false;
  const pages = Math.abs(offset) / pageWidth;
  return Math.abs(pages - Math.round(pages)) * pageWidth <= EDGE_SLACK;
};

export function useWebScrollEnd(settle: (event: ScrollEvent) => void, pageWidth: number, passed: (event: NativeScrollEvent) => number = sideways) {
  const quiet = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => { gone.current = true; clearTimeout(quiet.current); };
  }, []);
  const scrolled = useCallback((event: ScrollEvent) => {
    if (Platform.OS !== 'web' || gone.current) return;
    const { nativeEvent } = event;
    clearTimeout(quiet.current);
    quiet.current = setTimeout(() => {
      if (nativeEvent.layoutMeasurement.width > 0 && onPageEdge(passed(nativeEvent), pageWidth)) settle({ nativeEvent } as ScrollEvent);
    }, SCROLL_QUIET_MS);
  }, [settle, pageWidth, passed]);
  const moved = useCallback(() => { clearTimeout(quiet.current); }, []);
  return useMemo(() => ({ scrolled, moved }), [scrolled, moved]);
}
