import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import type { Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTopBarSpace } from '@/ui/TopBar';
import { stepTones } from './stepTones';

const UNDER_HEAD = 144;
const OVER_TABS = 24;
const GAP = 4;
const SHORTEST_PART = 20;

function Part({ from, to, read, palette }: { from: number; to: number; read: SharedValue<number>; palette: Palette }) {
  const { left, read: done } = stepTones(palette);
  const filled = useAnimatedStyle(() => ({ height: `${Math.min(1, Math.max(0, (read.get() - from) / (to - from))) * 100}%` }));
  return (
    <View style={{ flex: 1, borderRadius: 2, overflow: 'hidden', backgroundColor: left }}>
      <Animated.View style={[{ backgroundColor: done }, filled]} />
    </View>
  );
}

export default function StepLine({ count, read, palette }: { count: number; read: SharedValue<number>; palette: Palette }) {
  const top = useTopBarSpace() + UNDER_HEAD;
  const bottom = useTabBarSpace() + OVER_TABS;
  const [tall, setTall] = useState(0);
  const parts = tall / count - GAP >= SHORTEST_PART ? count : 1;
  return (
    <View testID="step-line" pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onLayout={event => setTall(event.nativeEvent.layout.height)}
      style={{ position: 'absolute', left: 6, top, bottom, width: 3, gap: GAP }}>
      {tall > 0 && Array.from({ length: parts }, (_, i) => <Part key={i} from={i * count / parts} to={(i + 1) * count / parts} read={read} palette={palette} />)}
    </View>
  );
}
