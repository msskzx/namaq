import { useCallback, useRef, type ComponentRef } from 'react';
import { AppState, useWindowDimensions, type View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { inView, look, SEEN_AFTER, type Box } from '@shared/onScreen';
import { useLater } from '@/lib/hooks/useLater';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

export type Signal = { tell: () => void; listen: (listener: () => void) => () => void };

export function signal(): Signal {
  const listeners = new Set<() => void>();
  return {
    tell: () => listeners.forEach(listener => listener()),
    listen: listener => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}

const LOOK_EVERY = 200;

export function useSeenOnScreen({ on, moved, top, bottom, boxes, onSeen }: {
  on: boolean;
  moved: Signal;
  top: number;
  bottom: number;
  boxes: () => Box[];
  onSeen: (keys: string[]) => void;
}) {
  const list = useRef<ComponentRef<typeof View>>(null);
  const window = useWindowDimensions();
  const later = useLater();
  const focused = useRef(false);
  const since = useRef<ReadonlyMap<string, number>>(new Map());
  const looked = useRef(0);
  const now = useLatest({ on, from: top, to: window.height - bottom, width: window.width, boxes, onSeen });

  const lookNow = useCallback(function lookAgain() {
    if (!focused.current || !now.current.on) return;
    looked.current = Date.now();
    list.current?.measureInWindow((x, y) => {
      if (!focused.current || !now.current.on) return;
      const { from, to, width, boxes: read, onSeen: tell } = now.current;
      const visible = Math.abs(x) < width / 2 ? inView(read().map(box => ({ ...box, top: box.top + y })), from, to) : [];
      const found = look(since.current, visible, Date.now());
      since.current = found.since;
      if (found.seen.length) tell(found.seen);
      if (found.seen.length < visible.length) later.after(SEEN_AFTER, lookAgain);
    });
  }, [later, now]);

  const onMove = useCallback(() => {
    if (Date.now() - looked.current >= LOOK_EVERY) lookNow();
    else later.after(LOOK_EVERY, lookNow);
  }, [later, lookNow]);

  const startAgain = useCallback(() => {
    since.current = new Map();
    later.cancel();
  }, [later]);
  useOnChange([on], () => { if (on) onMove(); else startAgain(); });
  useWhileOpen(() => moved.listen(onMove), [moved]);
  useWhileOpen(() => {
    const app = AppState.addEventListener('change', state => (state === 'active' ? onMove() : startAgain()));
    return () => app.remove();
  });
  useFocusEffect(useCallback(() => {
    focused.current = true;
    onMove();
    return () => {
      focused.current = false;
      startAgain();
    };
  }, [onMove, startAgain]));
  return { list, onMove };
}
