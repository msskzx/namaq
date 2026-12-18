import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { useCompact } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { hiddenProps, useHidden } from '@/ui/motion';
import { TOP_BAR, useTopBarSpace } from '@/ui/TopBar';

export default function UnderBar({ children, leaves = false, at = 0, onHeight, style }: {
  children: ReactNode; leaves?: boolean; at?: number; onHeight?: (height: number) => void; style?: StyleProp<ViewStyle>;
}) {
  const palette = usePalette();
  const top = useTopBarSpace();
  const folded = useCompact();
  const away = useHidden(folded);
  const reduced = useReducedMotion();
  const slide = useAnimatedStyle(() => {
    const moved = reduced ? (folded ? 1 : 0) : away.get();
    return {
      transform: [{ translateY: reduced && leaves ? 0 : -moved * TOP_BAR }],
      opacity: leaves ? interpolate(away.get(), [0, 0.7], [1, 0], 'clamp') : 1,
    };
  });
  return (
    <Animated.View {...hiddenProps(leaves && folded, 'box-none')} onLayout={event => onHeight?.(event.nativeEvent.layout.height)}
      style={[{ position: 'absolute', top: top + at, left: 0, right: 0, zIndex: 1 }, slide]}>
      <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.glass }]} />
      <View style={style}>{children}</View>
    </Animated.View>
  );
}

export function useUnderBarSpace() {
  const top = useTopBarSpace();
  const [height, setHeight] = useState(0);
  return [top + height, setHeight] as const;
}

export function useStuckLine() {
  const top = useTopBarSpace();
  return useCompact() ? top - TOP_BAR : top;
}
