import { Image } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { GARDEN } from './pictures';

export const RAIN_UNDER = 166;
const RAIN = { x: 80, width: 280, tile: 500, end: 822 };

export default function Rain({ shown, from }: { shown?: SharedValue<number>; from: number }) {
  const fall = useSharedValue(0);
  useOnChange([fall], () => fall.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1)));
  useOnLeave(() => cancelAnimation(fall));
  const seen = useAnimatedStyle(() => ({ opacity: shown ? shown.get() : 1 }));
  const falling = useAnimatedStyle(() => ({ transform: [{ translateY: (fall.get() - 1) * RAIN.tile }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: RAIN.x, top: from, width: RAIN.width, height: RAIN.end - from, overflow: 'hidden' }, seen]}>
      <Animated.View style={falling}>
        {[0, 1, 2].map(tile => <Image key={tile} source={GARDEN.rain} fadeDuration={0} accessible={false} style={{ width: RAIN.width, height: RAIN.tile }} />)}
      </Animated.View>
    </Animated.View>
  );
}
