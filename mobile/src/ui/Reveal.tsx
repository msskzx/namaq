import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig, ReduceMotion } from 'react-native-reanimated';

export const REVEAL_MS = 150;
const wordIn = FadeIn.duration(REVEAL_MS).reduceMotion(ReduceMotion.System);
const veilOut = FadeOut.duration(REVEAL_MS).reduceMotion(ReduceMotion.System);
const row = { flexDirection: 'row', alignItems: 'center' } as const;

export function RevealScope({ on, children }: { on: boolean; children: ReactNode }) {
  return <LayoutAnimationConfig key={on ? 'recite' : 'read'} skipEntering skipExiting>{children}</LayoutAnimationConfig>;
}

export function RevealSwap({ hidden, on, children }: { hidden: boolean; on: boolean; children: ReactNode }) {
  if (!on) return <View style={row}>{children}</View>;
  return (
    <Animated.View key={hidden ? 'veil' : 'word'} entering={hidden ? undefined : wordIn} exiting={hidden ? veilOut : undefined} style={row}>
      {children}
    </Animated.View>
  );
}
