import { useState } from 'react';
import { Easing, useReducedMotion, useSharedValue, withTiming, type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import type Animated from 'react-native-reanimated';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhenSeen } from '@/lib/hooks/useWhenSeen';

export type Turn = { since: number; length: number; still: boolean };

export function turnTime(at: number, turn: Turn) {
  'worklet';
  return turn.still ? turn.length : Math.max(0, at - turn.since);
}

const played = new Set<string>();

export function useTurn(nth: number, length: number, { id, still = false }: { id?: string; still?: boolean }): { box: AnimatedRef<Animated.View>; at: SharedValue<number>; turn: Turn } {
  const reduced = useReducedMotion();
  const [skipped] = useState(() => still || (id !== undefined && played.has(id)));
  const at = useSharedValue(0);
  const play = () => {
    at.set((nth - 1) * length);
    at.set(withTiming(nth * length, { duration: length, easing: Easing.linear }));
  };
  const box = useWhenSeen(!skipped && !reduced, () => {
    if (id !== undefined) played.add(id);
    if (nth === 1) play();
  });
  useOnChange([nth], () => { if (nth > 1) play(); });
  return { box, at, turn: { since: (nth - 1) * length, length, still: reduced || (nth === 1 && skipped) } };
}

export function useCount(key: string) {
  const [held, setHeld] = useState({ key, nth: 1 });
  if (held.key === key) return held.nth;
  setHeld({ key, nth: held.nth + 1 });
  return held.nth + 1;
}
