import { useRef } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SHOW } from '@/ui/motion';
import { useOnChange } from '@/lib/hooks/useOnChange';

const SLIDE = 14;

export default function SwitchView({ value, order, children }: {
  value: string;
  order: readonly string[];
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const seen = useRef(value);
  const progress = useSharedValue(1);
  const from = useSharedValue(0);
  useOnChange([value, reduced], () => {
    if (seen.current === value) return;
    const was = order.indexOf(seen.current);
    const now = order.indexOf(value);
    seen.current = value;
    if (reduced || was < 0 || now < 0) {
      progress.set(1);
      from.set(0);
      return;
    }
    from.set(now > was ? -SLIDE : SLIDE);
    progress.set(0);
    progress.set(withTiming(1, SHOW));
  });
  const style = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateX: from.get() * (1 - progress.get()) }],
  }));
  return <Animated.View key={value} style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}
