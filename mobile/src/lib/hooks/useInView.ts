import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { inView } from '@shared/onScreen';
import { useAppActive } from './useAppActive';
import { useLater } from './useLater';
import { useLatest } from './useLatest';
import type { Signal } from './useSeenOnScreen';
import { useWhileOpen } from './useWhileOpen';

export type FeedWindow = { moved: Signal; top: number; bottom: number; shown: boolean };

export type Sight = 'away' | 'edge' | 'here';

const LOOK_EVERY = 150;
const READY_FROM = 300;

export function useInView({ moved, top, bottom, shown }: FeedWindow) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const window = useWindowDimensions();
  const later = useLater();
  const looked = useRef(0);
  const active = useAppActive();
  const [focused, setFocused] = useState(false);
  const [sight, setSight] = useState<Sight>('away');
  const screen = useLatest({ from: top, to: window.height - bottom, width: window.width });
  const lookNow = useCallback(() => {
    looked.current = Date.now();
    box.current?.measureInWindow((x, y, _width, height) => {
      const { from, to, width } = screen.current;
      const near = height > 0 && Math.abs(x) < width / 2 && y < to + READY_FROM && y + height > from - READY_FROM;
      setSight(!near ? 'away' : inView([{ key: 'box', top: y, height }], from, to).length ? 'here' : 'edge');
    });
  }, [screen]);
  const onMove = useCallback(() => {
    if (Date.now() - looked.current >= LOOK_EVERY) lookNow();
    later.after(LOOK_EVERY, lookNow);
  }, [later, lookNow]);
  useWhileOpen(() => moved.listen(onMove), [moved]);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    onMove();
    return () => setFocused(false);
  }, [onMove]));
  const watched = shown && focused && active;
  return { box, onMove, sight: sight === 'here' && !watched ? 'edge' as const : sight };
}
