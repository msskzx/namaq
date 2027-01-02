import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import type { Palette } from '@/lib/theme';

export const ADDED_AFTER = 900;
const LIT = 350;
const STAYS = 900;
const FADES = 900;
const EDGE = 2;

export default function JustAdded({ on, corner, palette, children }: { on: boolean; corner: number; palette: Palette; children: ReactNode }) {
  const reduced = useReducedMotion();
  const light = useSharedValue(0);
  useEffect(() => {
    if (!on) return undefined;
    if (!reduced) { light.set(withDelay(ADDED_AFTER, withSequence(withTiming(1, { duration: LIT }), withDelay(STAYS, withTiming(0, { duration: FADES }))))); return undefined; }
    light.set(1);
    const out = setTimeout(() => light.set(0), ADDED_AFTER + LIT + STAYS + FADES);
    return () => { clearTimeout(out); light.set(0); };
  }, [on, light, reduced]);
  const edge = useAnimatedStyle(() => ({ opacity: light.get() }));
  return (
    <View>
      {children}
      <Animated.View pointerEvents="none" testID={on ? 'just-added' : undefined} style={[StyleSheet.absoluteFill, { borderWidth: EDGE, borderRadius: corner, borderColor: palette.accent }, edge]} />
    </View>
  );
}
