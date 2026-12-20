import type { ReactNode } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { clampToRect, zoomAt, type Camera, type Rect } from '@/lib/camera';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';

const STILL: Camera = { s: 1, x: 0, y: 0 };
const DOUBLE_TAP_ZOOM = 2;
const LEAST = 1;
const GLIDE = { duration: 220 };

export default function ZoomPan({ width, height, most, room, settled, onSettle, onTap, children }: {
  width: number; height: number;
  most: number;
  room: Rect;
  settled: unknown;
  onSettle: (camera: Camera) => void;
  onTap?: () => void;
  children: ReactNode;
}) {
  const camera = useSharedValue<Camera>(STILL);
  const pinchStart = useSharedValue<Camera>(STILL);
  const panStart = useSharedValue<Camera>(STILL);
  const focal = useSharedValue({ x: 0, y: 0 });
  const active = useSharedValue(0);
  useOnChange([settled], () => { camera.set(STILL); });
  const view = { width, height };
  const begin = () => {
    'worklet';
    active.set(active.get() + 1);
  };
  const finish = () => {
    'worklet';
    active.set(Math.max(0, active.get() - 1));
    if (active.get() === 0) scheduleOnRN(onSettle, clampToRect(camera.get(), room, view));
  };
  const pinch = Gesture.Pinch()
    .onStart(event => {
      begin();
      pinchStart.set(camera.get());
      focal.set({ x: event.focalX, y: event.focalY });
    })
    .onUpdate(event => {
      const was = focal.get();
      const zoomed = zoomAt(pinchStart.get(), event.scale, was.x, was.y, LEAST, most);
      camera.set(clampToRect({ s: zoomed.s, x: zoomed.x + event.focalX - was.x, y: zoomed.y + event.focalY - was.y }, room, view));
    })
    .onEnd(finish);
  const pan = Gesture.Pan()
    .hitSlop(BACK_EDGE_SLOP)
    .maxPointers(1)
    .onStart(() => {
      begin();
      panStart.set(camera.get());
    })
    .onUpdate(event => {
      const from = panStart.get();
      camera.set(clampToRect({ s: from.s, x: from.x + event.translationX, y: from.y + event.translationY }, room, view));
    })
    .onEnd(finish);
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(event => {
      if (active.get() > 0) return;
      const to = clampToRect(zoomAt(camera.get(), DOUBLE_TAP_ZOOM, event.x, event.y, LEAST, most), room, view);
      camera.set(withTiming(to, GLIDE, done => { if (done) scheduleOnRN(onSettle, to); }));
    });
  const tap = Gesture.Tap().onEnd(() => { if (onTap) scheduleOnRN(onTap); });
  const style = useAnimatedStyle(() => {
    const now = camera.get();
    return { transform: [{ translateX: now.x }, { translateY: now.y }, { scale: now.s }] };
  });
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, Gesture.Exclusive(doubleTap, tap))}>
      <Animated.View style={[{ width, height, transformOrigin: 'left top' }, style]}>{children}</Animated.View>
    </GestureDetector>
  );
}
