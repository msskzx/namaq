import type { ReactNode } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useOnChange } from '@/lib/hooks/useOnChange';

export type ZoomView = { scale: number; x: number; y: number };

const STILL: ZoomView = { scale: 1, x: 0, y: 0 };
const DOUBLE_TAP_ZOOM = 2;
const LEAST = 0.5;
const GLIDE = { duration: 220 };

export default function ZoomPan({ width, height, most, settled, onSettle, onTap, children }: {
  width: number; height: number;
  most: number;
  settled: unknown;
  onSettle: (view: ZoomView) => void;
  onTap?: () => void;
  children: ReactNode;
}) {
  const view = useSharedValue<ZoomView>(STILL);
  const start = useSharedValue<ZoomView>(STILL);
  const focal = useSharedValue({ x: 0, y: 0 });
  useOnChange([settled], () => { view.set(STILL); });
  const middle = { x: width / 2, y: height / 2 };
  const pinch = Gesture.Pinch()
    .onStart(event => {
      start.set(view.get());
      focal.set({ x: event.focalX, y: event.focalY });
    })
    .onUpdate(event => {
      const from = start.get();
      const scale = Math.min(most, Math.max(LEAST, from.scale * event.scale));
      const grow = scale / from.scale;
      const was = focal.get();
      view.set({
        scale,
        x: event.focalX - middle.x - grow * (was.x - middle.x - from.x),
        y: event.focalY - middle.y - grow * (was.y - middle.y - from.y),
      });
    })
    .onEnd(() => { scheduleOnRN(onSettle, view.get()); });
  const pan = Gesture.Pan()
    .maxPointers(1)
    .onStart(() => { start.set(view.get()); })
    .onUpdate(event => {
      const from = start.get();
      view.set({ scale: from.scale, x: from.x + event.translationX, y: from.y + event.translationY });
    })
    .onEnd(() => { scheduleOnRN(onSettle, view.get()); });
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(event => {
      const now = view.get();
      const scale = Math.min(most, now.scale * DOUBLE_TAP_ZOOM);
      const grow = scale / now.scale;
      const to = { scale, x: event.x - middle.x - grow * (event.x - middle.x - now.x), y: event.y - middle.y - grow * (event.y - middle.y - now.y) };
      view.set(withTiming(to, GLIDE, done => { if (done) scheduleOnRN(onSettle, to); }));
    });
  const tap = Gesture.Tap().onEnd(() => { if (onTap) scheduleOnRN(onTap); });
  const style = useAnimatedStyle(() => {
    const now = view.get();
    return { transform: [{ translateX: now.x }, { translateY: now.y }, { scale: now.scale }] };
  });
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, Gesture.Exclusive(doubleTap, tap))}>
      <Animated.View style={[{ width, height }, style]}>{children}</Animated.View>
    </GestureDetector>
  );
}
