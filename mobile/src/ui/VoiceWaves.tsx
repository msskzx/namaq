import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming, type SharedValue } from 'react-native-reanimated';

export const WAVES_KEPT = 4;
const FROM_MIDDLE = [2, 1, 0, 1, 2];
const REST = [11, 8, 5];
const TALLEST = [24, 20, 15];
const BAR = 3;
const RISE = { duration: 90 };
const FALL = { duration: 260 };

function Bar({ heard, back, color }: { heard: SharedValue<number[]>; back: number; color: string }) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => {
    const level = heard.get()[back] ?? 0;
    const rising = level > (heard.get()[back + 1] ?? 0);
    return { height: reduced ? REST[back] : withTiming(REST[back] + level * (TALLEST[back] - REST[back]), rising ? RISE : FALL) };
  });
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

export default function VoiceWaves({ heard, color }: { heard: SharedValue<number[]>; color: string }) {
  return (
    <View pointerEvents="none" style={styles.row}>
      {FROM_MIDDLE.map((back, at) => <Bar key={at} heard={heard} back={back} color={color} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, height: TALLEST[0] },
  bar: { width: BAR, borderRadius: BAR / 2 },
});
