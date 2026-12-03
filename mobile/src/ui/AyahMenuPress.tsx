import { useContext, useMemo, type ReactElement } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { AyahMenuContext } from './ayahMenuContext';
import type { WordAddress } from '@/lib/hooks/useWordViews';
import { buzz } from '@/lib/haptics';

export type AyahMenuKeys = string | readonly string[] | false;

const menuKeys = (menu: AyahMenuKeys): string[] => (menu === false ? [] : typeof menu === 'string' ? [menu] : [...menu]);

export function AyahMenuPress({ menu, from, wordAt, children }: { menu: AyahMenuKeys; from?: string;
  wordAt?: (x: number, y: number, keys: readonly string[]) => Promise<WordAddress | undefined>; children: ReactElement }) {
  const open = useContext(AyahMenuContext);
  const keys = useMemo(() => menuKeys(menu), [menu]);
  const press = useMemo(() => (keys.length && open
    ? Gesture.LongPress().runOnJS(true).onStart(event => {
      buzz();
      const at = { x: event.absoluteX, y: event.absoluteY };
      if (!wordAt) { open(keys, at, undefined, from); return; }
      void wordAt(at.x, at.y, keys).then(word => open(keys, at, word, from));
    })
    : null), [keys, open, wordAt, from]);
  return press ? <GestureDetector gesture={press}>{children}</GestureDetector> : children;
}
