import { useState } from 'react';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import MoveHint from '@/components/MoveHint';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useListening } from '@/lib/listen';
import { gestureDone } from '@/lib/moveHints';

const SWIPED = 60;

export function useSwiped(scroll: SharedValue<number>) {
  const [swiped, setSwiped] = useState(false);
  useAnimatedReaction(() => scroll.get() > SWIPED, now => { if (now) scheduleOnRN(setSwiped, true); });
  return swiped;
}

export default function SwipeHint({ swiped, hidden = false }: { swiped: boolean; hidden?: boolean }) {
  const hint = useMoveHint({ returns: true });
  const listening = useListening();
  useOnChange([swiped, hidden], () => {
    hint.drop();
    if (swiped) gestureDone('sceneUp');
    else if (!hidden) hint.ask('sceneUp');
  });
  return <MoveHint hint={hint} hidden={hidden || !!listening} />;
}
