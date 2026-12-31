import { useRef } from 'react';
import { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useOnChange } from '@/lib/hooks/useOnChange';

export const HIDE = { duration: 200, easing: Easing.in(Easing.cubic) };
export const SHOW = { duration: 260, easing: Easing.out(Easing.cubic) };
export const SIZE_SHIFT = { duration: 220, easing: Easing.out(Easing.cubic) };
export const FILL_IN = { duration: 250, easing: Easing.out(Easing.cubic) };
export const MARK_IN = { duration: 180, easing: Easing.out(Easing.back(2)) };
const SHAKE_STEP = { duration: 45, easing: Easing.inOut(Easing.quad) };
const SHAKE_REACH = 6;
const MARK_FROM = 0.6;
export const MENU_FROM = 0.96;

export function useMarkIn(shown: boolean, from = MARK_FROM) {
  const reduced = useReducedMotion();
  const grown = useSharedValue(shown ? 1 : 0);
  useOnChange([shown, grown, reduced], () => { grown.set(shown && !reduced ? withTiming(1, MARK_IN) : shown ? 1 : 0); });
  return useAnimatedStyle(() => ({ opacity: grown.get(), transform: [{ scale: interpolate(grown.get(), [0, 1], [from, 1]) }] }));
}

export function useFillIn(filled: boolean) {
  const reduced = useReducedMotion();
  const spread = useSharedValue(filled ? 1 : 0);
  useOnChange([filled, spread, reduced], () => { spread.set(filled && !reduced ? withTiming(1, FILL_IN) : filled ? 1 : 0); });
  return useAnimatedStyle(() => ({ transformOrigin: 'right', transform: [{ scaleX: filled && reduced ? 1 : spread.get() }] }));
}

export function useShake(wrong: boolean) {
  const reduced = useReducedMotion();
  const offset = useSharedValue(0);
  useOnChange([wrong, offset, reduced], () => {
    if (!wrong || reduced) return;
    offset.set(withSequence(withTiming(SHAKE_REACH, SHAKE_STEP), withTiming(-SHAKE_REACH, SHAKE_STEP), withTiming(SHAKE_REACH / 2, SHAKE_STEP), withTiming(0, SHAKE_STEP)));
  });
  return useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
}

export function useHidden(hidden: boolean): SharedValue<number> {
  const reduced = useReducedMotion();
  const away = useSharedValue(hidden ? 1 : 0);
  useOnChange([hidden, away, reduced], () => { away.set(reduced ? (hidden ? 1 : 0) : withTiming(hidden ? 1 : 0, hidden ? HIDE : SHOW)); });
  return away;
}

export function useSlideAway(hidden: boolean, edge: 'top' | 'bottom' | 'right', size: number) {
  const away = useHidden(hidden);
  const reduced = useReducedMotion();
  const content = useAnimatedStyle(() => ({
    transform: [{ [edge === 'right' ? 'translateX' : 'translateY']: reduced ? 0 : interpolate(away.get(), [0, 1], [0, edge === 'top' ? -size : size]) } as { translateX: number } | { translateY: number }],
    opacity: away.get() < 1 ? 1 : 0,
  }));
  const frame = useAnimatedStyle(() => ({ height: reduced ? (away.get() < 1 ? size : 0) : interpolate(away.get(), [0, 1], [size, 0]) }));
  return { content, frame };
}

export const hiddenProps = (hidden: boolean, shown: 'auto' | 'box-none' = 'auto') => ({
  pointerEvents: hidden ? 'none' as const : shown,
  accessibilityElementsHidden: hidden,
  importantForAccessibility: hidden ? 'no-hide-descendants' as const : 'auto' as const,
});

export function useOnProgress(on: boolean): SharedValue<number> {
  const reduced = useReducedMotion();
  const progress = useSharedValue(on ? 1 : 0);
  useOnChange([on, progress, reduced], () => { progress.set(reduced ? (on ? 1 : 0) : withTiming(on ? 1 : 0, SHOW)); });
  return progress;
}

export const glide = Easing.inOut(Easing.cubic);
export const settle = Easing.out(Easing.cubic);

export function part(at: number, from: number, length: number) {
  'worklet';
  return Math.min(1, Math.max(0, (at - from) / length));
}

export function mix(from: number, to: number, at: number) {
  'worklet';
  return from + (to - from) * at;
}

export function useAnswerClock(answered: boolean, length: number): SharedValue<number> {
  const reduced = useReducedMotion();
  const clock = useSharedValue(answered || reduced ? length : 0);
  const was = useRef(answered);
  useOnChange([answered, length, reduced], () => {
    const fresh = answered && !was.current && !reduced;
    was.current = answered;
    clock.set(fresh ? withTiming(length, { duration: length, easing: Easing.linear }) : answered || reduced ? length : 0);
  });
  return clock;
}
