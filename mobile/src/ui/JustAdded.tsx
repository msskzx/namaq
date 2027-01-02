import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { useOnChange } from '@/lib/hooks/useOnChange';
import type { Palette } from '@/lib/theme';

export const ADDED_AFTER = 900;
const LIT = 350;
const STAYS = 900;
const FADES = 900;
const EDGE = 2;

export default function JustAdded({ on, corner, palette, children }: { on: boolean; corner: number; palette: Palette; children: ReactNode }) {
  const reduced = useReducedMotion();
  const light = useSharedValue(0);
  useOnChange([on], () => {
    if (!on) return;
    const to = (strength: number, duration: number) => withTiming(strength, { duration: reduced ? 0 : duration, reduceMotion: ReduceMotion.Never });
    light.set(withDelay(reduced ? 0 : ADDED_AFTER, withSequence(ReduceMotion.Never, to(1, LIT), withDelay(STAYS, to(0, FADES), ReduceMotion.Never)), ReduceMotion.Never));
  });
  const edge = useAnimatedStyle(() => ({ opacity: light.get() }));
  return (
    <View>
      {children}
      <Animated.View pointerEvents="none" testID={on ? 'just-added' : undefined} style={[StyleSheet.absoluteFill, { borderWidth: EDGE, borderRadius: corner, borderColor: palette.accent }, edge]} />
    </View>
  );
}
