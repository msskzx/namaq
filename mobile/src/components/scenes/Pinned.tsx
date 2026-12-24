import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

export default function Pinned({ index, last, here, scroll, height, children }: { index: number; last: number; here: boolean; scroll: SharedValue<number>; height: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const at = Math.max(0, Math.min(scroll.get(), last * height)) / height;
    return { opacity: Math.max(0, 1 - Math.abs(at - index) * 2.5) };
  });
  return (
    <View style={{ height }}>
      <Animated.View style={[{ height }, style]} pointerEvents={here ? 'box-none' : 'none'} aria-hidden={!here}
        accessibilityElementsHidden={!here} importantForAccessibility={here ? 'auto' : 'no-hide-descendants'}>
        {children}
      </Animated.View>
    </View>
  );
}
