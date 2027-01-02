import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';

const STRIPS = {
  short: { count: 5, fadeOut: 1 },
  middle: { count: 14, fadeOut: 4 },
  long: { count: 29, fadeOut: 9 },
};
const FADE_IN = 0.5;
const DOT = 3;
const PITCH = DOT + 3;
const TALLEST = 26;
const STEP_MS = 170;
const RISE_MS = 40;
const FALL_MS = 180;

type Strip = (typeof STRIPS)['short'];

function Mark({ live, past, slid, at, strip: { count, fadeOut }, still, color }: {
  live: SharedValue<number>; past: SharedValue<number[]>; slid: SharedValue<number>; at: number; strip: Strip; still: boolean; color: string;
}) {
  const fromMiddle = Math.abs(at - (count - 1) / 2) / count;
  const style = useAnimatedStyle(() => {
    const level = still ? live.get() * (1 - fromMiddle) : at ? past.get()[at - 1] ?? 0 : live.get();
    const place = at + slid.get();
    return {
      height: DOT + level * (TALLEST - DOT),
      opacity: still ? 1 : Math.max(0, Math.min(1, place / FADE_IN, (count - place) / fadeOut)),
    };
  });
  return <Animated.View style={[styles.mark, { backgroundColor: color }, style]} />;
}

export default function VoiceWaves({ heard, color, length = 'short' }: { heard: SharedValue<number>; color: string; length?: keyof typeof STRIPS }) {
  const still = useReducedMotion();
  const strip = STRIPS[length];
  const { count } = strip;
  const live = useSharedValue(0);
  const past = useSharedValue<number[]>([]);
  const slid = useSharedValue(still ? 0.5 : 0);
  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    const passed = timeSincePreviousFrame ?? 0;
    const level = live.get();
    const toward = heard.get();
    const next = toward + (level - toward) * Math.exp(-passed / (toward > level ? RISE_MS : FALL_MS));
    live.set(next);
    if (still) return;
    const gone = slid.get() + passed / STEP_MS;
    if (gone >= 1) past.set([next, ...past.get()].slice(0, count));
    slid.set(gone % 1);
  }, false);
  useFramesRunning(frames, true);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: slid.get() * PITCH - DOT / 2 }] }));
  return (
    <View pointerEvents="none" style={[styles.strip, { width: count * PITCH }]}>
      <Animated.View style={[styles.row, moving]}>
        {Array.from({ length: count }, (_, at) => <Mark key={at} live={live} past={past} slid={slid} at={at} strip={strip} still={still} color={color} />)}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { height: TALLEST, alignSelf: 'center', direction: 'ltr' },
  row: { flexDirection: 'row', alignItems: 'center', gap: PITCH - DOT, height: TALLEST },
  mark: { width: DOT, borderRadius: DOT / 2 },
});
