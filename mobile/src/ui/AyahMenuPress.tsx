import { useContext, useMemo, type ReactElement } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { AyahMenuContext, type AyahWordPlace } from './ayahMenuContext';
import { buzz } from '@/lib/haptics';

export type AyahMenuKeys = string | readonly string[] | false;

export const menuKeys = (menu: AyahMenuKeys): string[] => (menu === false ? [] : typeof menu === 'string' ? [menu] : [...menu]);

export function AyahMenuPress({ menu, wordAt, children }: { menu: AyahMenuKeys;
  wordAt?: (x: number, y: number) => Promise<AyahWordPlace | undefined>; children: ReactElement }) {
  const open = useContext(AyahMenuContext);
  const keys = useMemo(() => menuKeys(menu), [menu]);
  const press = useMemo(() => (keys.length && open
    ? Gesture.LongPress().runOnJS(true).onStart(event => {
      buzz();
      const at = { x: event.absoluteX, y: event.absoluteY };
      if (!wordAt) { open(keys, at); return; }
      void wordAt(at.x, at.y).then(word => open(keys, at, word && keys.includes(word.key) ? word : undefined));
    })
    : null), [keys, open, wordAt]);
  return press ? <GestureDetector gesture={press}>{children}</GestureDetector> : children;
}
