import { useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { useOnChange } from './useOnChange';

type Scroller = { current: { scrollTo: (to: { y: number; animated: boolean }) => void } | null };

export function useKeptPage(list: Scroller, page: number, screen: number) {
  const [height, setHeight] = useState(screen);
  const kept = useRef<number | null>(null);
  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    if (layout.height <= 0 || Math.round(layout.height) === Math.round(height)) return;
    kept.current = page;
    setHeight(layout.height);
  };
  useOnChange([height], () => {
    if (kept.current === null) return;
    list.current?.scrollTo({ y: kept.current * height, animated: false });
    kept.current = null;
  });
  return { height, onLayout };
}
