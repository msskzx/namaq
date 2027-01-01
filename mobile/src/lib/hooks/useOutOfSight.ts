import type { ComponentRef, RefObject } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import { useLatest } from './useLatest';
import { useWhileOpen } from './useWhileOpen';

const LOOK_EVERY = 500;

export function useOutOfSight(box: RefObject<ComponentRef<typeof View> | null>, on: boolean, gone: () => void) {
  const { width, height } = useWindowDimensions();
  const latest = useLatest(gone);
  useWhileOpen(() => {
    if (!on) return;
    const timer = setInterval(() => box.current?.measureInWindow((x, y, wide, tall) => {
      if (y + tall <= 0 || y >= height || x + wide <= 0 || x >= width) latest.current();
    }), LOOK_EVERY);
    return () => clearInterval(timer);
  }, [on, width, height]);
}
