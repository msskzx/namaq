import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import type { Palette } from '@/lib/theme';

export default function RideRing({ position, size, step, edge, palette }: { position: SharedValue<number>; size: number; step: number; edge: number; palette: Palette }) {
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: -position.get() * step }] }));
  return (
    <Animated.View testID="question-ring" pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, right: edge, width: size, justifyContent: 'center' }, moved]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: palette.ink }} />
    </Animated.View>
  );
}
