import type { ReactNode } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSceneSize } from '@/components/scenes/SceneFrame';
import { useOnChange } from '@/lib/hooks/useOnChange';
import TapLayer from '@/ui/TapLayer';
import { DRAWN } from './pictures';

const SEAM = 4;
const GROW = 520;

export default function Choice({ label, place, grown, onPress, children }: { label: string; place: 'whole' | 'top' | 'low'; grown: boolean; onPress: () => void; children: ReactNode }) {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  const tall = DRAWN.height * scale;
  const share = useSharedValue(place === 'whole' ? 1 : 0);
  useOnChange([grown], () => { if (grown) share.set(withTiming(1, { duration: GROW, easing: Easing.out(Easing.cubic) })); });
  const half = height / 2 - SEAM / 2;
  const from = place === 'low' ? height / 2 + SEAM / 2 : 0;
  const box = useAnimatedStyle(() => ({ top: from * (1 - share.get()), height: half + (height - half) * share.get() }));
  const inHalf = half / 2 - DRAWN.middle * scale;
  const inWhole = (height - tall) / 2;
  const drawn = useAnimatedStyle(() => ({ transform: [{ translateY: inHalf + (inWhole - inHalf) * share.get() }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, overflow: 'hidden', zIndex: grown ? 1 : 0 }, box]}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: (width - DRAWN.width * scale) / 2, width: DRAWN.width * scale, height: tall }, drawn]}>{children}</Animated.View>
      <TapLayer label={label} onPress={onPress} />
    </Animated.View>
  );
}
