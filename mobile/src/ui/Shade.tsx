import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, type AnimatedStyle } from 'react-native-reanimated';
import { SEA_ART } from '@/lib/theme';

export default function Shade({ fill = SEA_ART.backing, edge, style, children }: { fill?: string; edge?: string; style?: StyleProp<AnimatedStyle<ViewStyle>>; children: React.ReactNode }) {
  return <Animated.View entering={FadeIn.duration(450)} style={[{ backgroundColor: fill, borderRadius: 24, borderColor: edge, borderWidth: edge ? StyleSheet.hairlineWidth * 2 : 0, paddingVertical: 14, paddingHorizontal: 12, gap: 14 }, style]}>{children}</Animated.View>;
}
