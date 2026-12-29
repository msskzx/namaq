import type { ReactNode } from 'react';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { PageLift } from './pageLift';

export default function LiftedPage({ children, over }: { children: ReactNode; over: ReactNode }) {
  const lift = useSharedValue(0);
  const moved = useAnimatedStyle(() => ({ transform: lift.get() ? [{ translateY: -lift.get() }] : [] }));
  return (
    <PageLift.Provider value={lift}>
      <Animated.View style={[{ flex: 1 }, moved]}>{children}</Animated.View>
      {over}
    </PageLift.Provider>
  );
}
