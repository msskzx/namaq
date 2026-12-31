import { useRef, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SIZE_SHIFT } from './motion';

const UNMEASURED = -1;

// see R0088
export default function SizeEase({ still = false, style, children }: { still?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const jumps = reduced || still;
  const height = useSharedValue(UNMEASURED);
  const last = useRef(UNMEASURED);
  const box = useAnimatedStyle(() => (height.get() === UNMEASURED ? {} : { height: height.get() }));
  const laid = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    const was = last.current;
    last.current = next;
    if (next === 0) {
      height.set(was <= 0 || jumps ? UNMEASURED : withTiming(0, SIZE_SHIFT, done => { if (done) height.set(UNMEASURED); }));
      return;
    }
    height.set(was <= 0 || jumps ? next : withTiming(next, SIZE_SHIFT));
  };
  return (
    <Animated.View style={[{ overflow: 'hidden' }, box]}>
      <View style={[{ flexShrink: 0 }, style]} onLayout={laid}>{children}</View>
    </Animated.View>
  );
}
