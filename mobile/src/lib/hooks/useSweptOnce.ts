import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, { measure, useAnimatedRef, useFrameCallback, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { glide } from '@/ui/motion';

const LOOK_EVERY = 6;
const LOOKS_UNMEASURED = 20;
const PAUSE = 300;
const START = 350;
const PER_WORD = 50;
const LONGEST = 1000;
const IN_VIEW = 0.85;

const swept = new Set<string>();

export function useSweptOnce(id: string, words: number) {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const box = useAnimatedRef<Animated.View>();
  const [still] = useState(() => reduced || words === 0 || swept.has(id));
  const sweep = useSharedValue(still ? 1 : 0);
  const started = useSharedValue(still);
  const frames = useSharedValue(0);
  const duration = Math.min(LONGEST, START + PER_WORD * words);
  const done = () => { swept.add(id); };
  useFrameCallback(() => {
    'worklet';
    if (started.get()) return;
    frames.set(frames.get() + 1);
    if (frames.get() % LOOK_EVERY) return;
    const at = measure(box);
    const seen = at ? at.pageY >= 0 && at.pageY < height * IN_VIEW && Math.abs(at.pageX) < width / 2 : frames.get() > LOOK_EVERY * LOOKS_UNMEASURED;
    if (!seen) return;
    started.set(true);
    sweep.set(withDelay(PAUSE, withTiming(1, { duration, easing: glide })));
    scheduleOnRN(done);
  }, !still);
  return { box, sweep };
}
