import { useState } from 'react';
import { useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useWhenSeen } from '@/lib/hooks/useWhenSeen';
import { glide } from '@/ui/motion';

const PAUSE = 300;
const START = 350;
const PER_WORD = 50;
const LONGEST = 1000;

const swept = new Set<string>();

export function useSweptOnce(id: string, words: number) {
  const reduced = useReducedMotion();
  const [still] = useState(() => reduced || words === 0 || swept.has(id));
  const sweep = useSharedValue(still ? 1 : 0);
  const duration = Math.min(LONGEST, START + PER_WORD * words);
  const box = useWhenSeen(!still, () => {
    swept.add(id);
    sweep.set(withDelay(PAUSE, withTiming(1, { duration, easing: glide })));
  });
  return { box, sweep };
}
