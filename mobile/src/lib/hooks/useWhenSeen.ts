import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, { measure, useAnimatedRef, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useOnChange } from '@/lib/hooks/useOnChange';

const LOOK_EVERY = 6;
const LOOKS_UNMEASURED = 20;
const IN_VIEW = 0.85;

export function useWhenSeen(waiting: boolean, onSeen: () => void) {
  const { width, height } = useWindowDimensions();
  const box = useAnimatedRef<Animated.View>();
  const frames = useSharedValue(0);
  const told = useSharedValue(false);
  const [seen, setSeen] = useState(false);
  const tell = () => {
    setSeen(true);
    onSeen();
  };
  const look = useFrameCallback(() => {
    'worklet';
    if (told.get()) return;
    frames.set(frames.get() + 1);
    if (frames.get() % LOOK_EVERY) return;
    const at = measure(box);
    const here = at ? at.pageY + at.height > 0 && at.pageY < height * IN_VIEW && Math.abs(at.pageX) < width / 2 : frames.get() > LOOK_EVERY * LOOKS_UNMEASURED;
    if (!here) return;
    told.set(true);
    scheduleOnRN(tell);
  }, waiting);
  useOnChange([seen], () => { if (seen) look.setActive(false); });
  return box;
}
