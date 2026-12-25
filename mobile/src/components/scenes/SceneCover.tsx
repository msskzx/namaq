import { useRef, type ComponentRef, type ReactElement } from 'react';
import { View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { noteCover, type Picture } from '@/lib/pictureOpen';
import { useLatest } from '@/lib/hooks/useLatest';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

function Opening({ id, picture, width, children }: { id: string; picture: Picture; width?: number; children: ReactElement }) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const latest = useLatest(picture);
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  useWhileOpen(() => (focused && !reduced ? noteCover(id, {
    picture: () => latest.current,
    measure: done => {
      if (box.current) box.current.measureInWindow((x, y, width, height) => done({ x, y, width, height }));
      else done({ x: 0, y: 0, width: 0, height: 0 });
    },
  }) : undefined), [id, focused, reduced]);
  return <View ref={box} collapsable={false} style={{ width }}>{children}</View>;
}

export default function SceneCover({ id, opens, picture, width, children }: { id: string; opens: boolean; picture: Picture; width?: number; children: ReactElement }) {
  return opens ? <Opening id={id} picture={picture} width={width}>{children}</Opening> : children;
}
