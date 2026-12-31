import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming, type SharedValue } from 'react-native-reanimated';

const NARROW = 2;
const WIDE = 8;
export const WAVES_KEPT = WIDE + 2;
const REST = { middle: 11, edge: 5 };
const TALLEST = { middle: 24, edge: 15 };
const BAR = 3;
const RISE = { duration: 90 };
const FALL = { duration: 260 };

const between = ({ middle, edge }: { middle: number; edge: number }, share: number) => middle + (edge - middle) * share;

function Bar({ heard, back, reach, color }: { heard: SharedValue<number[]>; back: number; reach: number; color: string }) {
  const reduced = useReducedMotion();
  const rest = between(REST, back / reach);
  const tallest = between(TALLEST, back / reach);
  const style = useAnimatedStyle(() => {
    const level = heard.get()[back] ?? 0;
    const rising = level > (heard.get()[back + 1] ?? 0);
    return { height: reduced ? rest : withTiming(rest + level * (tallest - rest), rising ? RISE : FALL) };
  });
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

export default function VoiceWaves({ heard, color, wide = false }: { heard: SharedValue<number[]>; color: string; wide?: boolean }) {
  const reach = wide ? WIDE : NARROW;
  return (
    <View pointerEvents="none" style={styles.row}>
      {Array.from({ length: reach * 2 + 1 }, (_, at) => <Bar key={at} heard={heard} back={Math.abs(at - reach)} reach={reach} color={color} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, height: TALLEST.middle },
  bar: { width: BAR, borderRadius: BAR / 2 },
});
