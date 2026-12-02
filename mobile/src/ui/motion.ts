import { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useOnChange } from '@/lib/hooks/useOnChange';

export const HIDE = { duration: 200, easing: Easing.in(Easing.cubic) };
export const SHOW = { duration: 260, easing: Easing.out(Easing.cubic) };

export function useHidden(hidden: boolean): SharedValue<number> {
  const away = useSharedValue(hidden ? 1 : 0);
  useOnChange([hidden, away], () => { away.value = withTiming(hidden ? 1 : 0, hidden ? HIDE : SHOW); });
  return away;
}

export function useSlideAway(hidden: boolean, edge: 'top' | 'bottom', size: number) {
  const away = useHidden(hidden);
  const reduced = useReducedMotion();
  const content = useAnimatedStyle(() => ({
    transform: [{ translateY: reduced ? 0 : interpolate(away.value, [0, 1], [0, edge === 'top' ? -size : size]) }],
    opacity: interpolate(away.value, [0, 0.7], [1, 0], 'clamp'),
  }));
  const frame = useAnimatedStyle(() => ({ height: reduced ? (away.value < 1 ? size : 0) : interpolate(away.value, [0, 1], [size, 0]) }));
  return { content, frame };
}

export const hiddenProps = (hidden: boolean, shown: 'auto' | 'box-none' = 'auto') => ({
  pointerEvents: hidden ? 'none' as const : shown,
  accessibilityElementsHidden: hidden,
  importantForAccessibility: hidden ? 'no-hide-descendants' as const : 'auto' as const,
});
