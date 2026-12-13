import type { ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SIZE_SHIFT } from './motion';

const UNMEASURED = -1;

export default function SizeEase({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const height = useSharedValue(UNMEASURED);
  const box = useAnimatedStyle(() => (height.get() === UNMEASURED ? {} : { height: height.get() }));
  const laid = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    const first = height.get() === UNMEASURED;
    height.set(first || reduced ? next : withTiming(next, SIZE_SHIFT));
  };
  return (
    <Animated.View style={[{ overflow: 'hidden' }, box]}>
      <View style={[{ flexShrink: 0 }, style]} onLayout={laid}>{children}</View>
    </Animated.View>
  );
}
