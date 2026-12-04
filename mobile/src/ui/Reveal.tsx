import { useState, type ReactNode } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useBeforePaint } from '@/lib/hooks/useBeforePaint';
import { useOnChange } from '@/lib/hooks/useOnChange';

export const REVEAL_MS = 150;

type Seen = { hidden: boolean; start: string; look: string; fading: string | null };

export function RevealVeil({ hidden, start, look, under, draw }: { hidden: boolean; start: string; look: string; under: string; draw: (look: string) => ReactNode }) {
  const reduced = useReducedMotion();
  const [seen, setSeen] = useState<Seen>({ hidden, start, look, fading: null });
  useBeforePaint([hidden, start, look], () => {
    if (seen.hidden === hidden && seen.start === start && (!hidden || seen.look === look)) return;
    const reveal = seen.hidden && !hidden && seen.start === start && !reduced;
    setSeen({ hidden, start, look: hidden ? look : seen.look, fading: reveal ? seen.look : null });
  });
  if (hidden || seen.fading === null) return null;
  const done = () => setSeen(was => ({ ...was, fading: null }));
  return <Ghost under={under} onDone={done}>{draw(seen.fading)}</Ghost>;
}

function Ghost({ under, onDone, children }: { under: string; onDone: () => void; children: ReactNode }) {
  const shown = useSharedValue(1);
  useOnChange([], () => {
    shown.value = withTiming(0, { duration: REVEAL_MS }, finished => { if (finished) scheduleOnRN(onDone); });
  });
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  return (
    <Animated.View testID="reveal-veil" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.ghost, fade]}>
      <View style={{ backgroundColor: under, borderRadius: 5 }}>{children}</View>
    </Animated.View>
  );
}

const swapped = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
const styles = StyleSheet.create({ ghost: { position: 'absolute', top: 0, bottom: 0, ...(swapped ? { left: 0 } : { right: 0 }), justifyContent: 'center' } });
