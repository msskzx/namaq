import { useState, type ReactNode } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useBeforePaint } from '@/lib/hooks/useBeforePaint';

export const REVEAL_MS = 150;

export function RevealVeil({ hidden, under, children }: { hidden: boolean; under: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ hidden, fading: false });
  const shown = useSharedValue(0);
  useBeforePaint([hidden], () => {
    if (state.hidden === hidden) return;
    const reveal = state.hidden && !hidden && !reduced;
    if (reveal) {
      shown.value = 1;
      shown.value = withTiming(0, { duration: REVEAL_MS });
    }
    setState({ hidden, fading: reveal });
  });
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  if (hidden || !state.fading) return null;
  return (
    <Animated.View testID="reveal-veil" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.ghost, fade]}>
      <View style={{ backgroundColor: under, borderRadius: 5 }}>{children}</View>
    </Animated.View>
  );
}

const swapped = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
const styles = StyleSheet.create({ ghost: { position: 'absolute', top: 0, bottom: 0, ...(swapped ? { left: 0 } : { right: 0 }), justifyContent: 'center' } });
