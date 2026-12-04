import { useImperativeHandle, useState, type ReactNode, type Ref } from 'react';
import { Animated as Native, Easing, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { useCompact } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { HIDE, SHOW, hiddenProps, useHidden } from '@/ui/motion';
import { useOnChange } from '@/lib/hooks/useOnChange';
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
    const moved = reduced ? (folded ? 1 : 0) : away.value;
    return {
      transform: [{ translateY: reduced && leaves ? 0 : -moved * TOP_BAR }],
      opacity: leaves ? interpolate(away.value, [0, 0.7], [1, 0], 'clamp') : 1,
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

export function StickyUnderBar({ ref, children, onLayout, scrollAnimatedValue }: {
  ref?: Ref<{ setNextHeaderY: (y: number) => void }>;
  children?: ReactNode; onLayout: (event: LayoutChangeEvent) => void; scrollAnimatedValue: Native.Value;
}) {
  const line = useStuckLine();
  const folded = useCompact();
  const reduced = useReducedMotion();
  const [offset] = useState(() => new Native.Value(line));
  const [y, setY] = useState(0);
  useImperativeHandle(ref, () => ({ setNextHeaderY: () => {} }), []);
  useOnChange([line], () => {
    Native.timing(offset, { toValue: line, duration: reduced ? 0 : folded ? HIDE.duration : SHOW.duration,
      easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  });
  const translateY = Native.add(scrollAnimatedValue, offset).interpolate({ inputRange: [y, y + 1], outputRange: [0, 1], extrapolateLeft: 'clamp' });
  return (
    <Native.View onLayout={event => { setY(event.nativeEvent.layout.y); onLayout(event); }} style={{ zIndex: 10, transform: [{ translateY }] }}>
      {children}
    </Native.View>
  );
}
