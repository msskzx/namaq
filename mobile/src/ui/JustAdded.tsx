import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import type { Palette } from '@/lib/theme';

export const ADDED_AFTER = 900;
const LIT = 350;
const STAYS = 900;
const FADES = 900;
const EDGE = 2;

export default function JustAdded({ on, corner, palette, children }: { on: boolean; corner: number; palette: Palette; children: ReactNode }) {
  const light = useSharedValue(0);
  useEffect(() => {
    if (on) light.set(withDelay(ADDED_AFTER, withSequence(withTiming(1, { duration: LIT }), withDelay(STAYS, withTiming(0, { duration: FADES })))));
  }, [on, light]);
  const edge = useAnimatedStyle(() => ({ opacity: light.get() }));
  return (
    <View>
      {children}
      <Animated.View pointerEvents="none" testID={on ? 'just-added' : undefined} style={[StyleSheet.absoluteFill, { borderWidth: EDGE, borderRadius: corner, borderColor: palette.accent }, edge]} />
    </View>
  );
}
