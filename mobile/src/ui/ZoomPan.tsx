import { useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming, type DerivedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { coverCamera, mixCamera, pinchCamera, scaleAbout, type Camera, type Fingers, type Size } from '@/lib/camera';
import { journeyCamera, type Journey } from '@/lib/journey';
import { MIN_TAP } from '@/ui/tapSize';
import { glide } from '@/ui/motion';
import { useOnChange } from '@/lib/hooks/useOnChange';

const DOUBLE_TAP_ZOOM = 2;
const TAP_REACH = 10;
const GLIDE = { duration: 220 };
const LANDED = 0.01;
const TRAVEL = { duration: 500, easing: glide };

const isLanded = (at: number) => {
  'worklet';
  return Math.abs(at - Math.round(at)) < LANDED;
};

export default function ZoomPan({ width, height, content, home, homeTurn, most, onSettle, onTap, spots = [], lead, journey, travels = false, children, over }: {
  width: number; height: number;
  content: Size;
  home: Camera;
  homeTurn: unknown;
  most: number;
  onSettle: (camera: Camera) => void;
  onTap?: () => void;
  spots?: readonly (readonly [number, number])[];
  lead?: { to: Camera | undefined; at: DerivedValue<number> };
  journey?: { route: Journey | undefined; at: SharedValue<number>; aim: { turn: number; index: number } };
  travels?: boolean;
  children: ReactNode;
  over?: (camera: DerivedValue<Camera>) => ReactNode;
}) {
  const view = { width, height };
  const camera = useSharedValue<Camera>(coverCamera(home, content, view, most));
  const fingers = useSharedValue<Fingers | null>(null);
  const dragged = useSharedValue({ x: 0, y: 0 });
  const active = useSharedValue(0);
  const moved = useSharedValue(false);
  const onSpot = useSharedValue(false);
  const reduced = useReducedMotion();
  const led = lead?.to && coverCamera(lead.to, content, view, most);
  const leadAt = lead?.at;
  const seen = useDerivedValue(() => (led && leadAt ? mixCamera(camera.get(), led, leadAt.get()) : camera.get()));
  const glideTo = (to: Camera) => {
    'worklet';
    camera.set(withTiming(to, GLIDE, done => { if (done) scheduleOnRN(onSettle, to); }));
  };
  const laidOn = useRef(content.width);
  const turnedAt = useRef(homeTurn);
  const atHome = useSharedValue(true);
  const goingHome = useSharedValue(false);
  const leaveHome = () => {
    'worklet';
    atHome.set(false);
    goingHome.set(false);
  };
  const setOut = useSharedValue<{ from: Camera; at: number } | null>(null);
  const joined = useSharedValue(false);
  const homeTurns = useSharedValue(0);
  const stopFollowing = () => {
    'worklet';
    setOut.set(null);
    joined.set(false);
  };
  useOnChange([homeTurn, home.s, home.x, home.y, width, height, content.width, content.height], () => {
    const now = camera.get();
    const held = coverCamera({ ...now, s: (now.s * laidOn.current) / content.width }, content, view, most);
    const there = coverCamera(home, content, view, most);
    laidOn.current = content.width;
    const going = turnedAt.current !== homeTurn || goingHome.get();
    turnedAt.current = homeTurn;
    const at = atHome.get() && !going ? there : held;
    camera.set(at);
    if (!going) { onSettle(at); return; }
    stopFollowing();
    homeTurns.set(homeTurns.get() + 1);
    atHome.set(true);
    goingHome.set(true);
    camera.set(withTiming(there, reduced ? { duration: 0 } : travels ? TRAVEL : GLIDE, done => {
      if (!done) return;
      goingHome.set(false);
      scheduleOnRN(onSettle, there);
    }));
  });
  const route = journey?.route;
  const routeAt = journey?.at;
  const glideToStop = (index: number) => {
    'worklet';
    if (!route || route.stops[index]?.stays !== false) return;
    const to = coverCamera(journeyCamera(route, index), content, view, most);
    leaveHome();
    stopFollowing();
    camera.set(withTiming(to, reduced ? { duration: 0 } : TRAVEL, done => { if (done) scheduleOnRN(onSettle, to); }));
  };
  const aimedAt = useRef(journey?.aim.turn);
  useOnChange([journey?.aim.turn], () => {
    if (!journey || aimedAt.current === journey.aim.turn) return;
    aimedAt.current = journey.aim.turn;
    glideToStop(journey.aim.index);
  });
  useAnimatedReaction(() => ({ at: routeAt?.get() ?? 0, turn: homeTurns.get() }), ({ at, turn }, before) => {
    if (!route || !before || at === before.at || turn !== before.turn) return;
    if (active.get() > 0) { stopFollowing(); return; }
    const landed = isLanded(at);
    if (landed && isLanded(before.at) && Math.abs(at - before.at) > 1 - LANDED) { glideToStop(Math.round(at)); return; }
    if (!setOut.get() && (landed || !isLanded(before.at))) return;
    const start = setOut.get() ?? { from: camera.get(), at: before.at };
    if (!setOut.get()) { setOut.set(start); leaveHome(); }
    if (reduced && !landed) return;
    const along = coverCamera(journeyCamera(route, landed ? Math.round(at) : at), content, view, most);
    const share = joined.get() ? 1 : Math.min(1, Math.abs(at - start.at));
    if (share > 1 - LANDED) joined.set(true);
    const next = joined.get() ? along : mixCamera(start.from, along, share);
    camera.set(next);
    if (landed) scheduleOnRN(onSettle, next);
  }, [route, reduced, width, height, content.width, content.height]);
  const begin = () => {
    'worklet';
    moved.set(true);
    active.set(active.get() + 1);
    leaveHome();
    stopFollowing();
  };
  const finish = () => {
    'worklet';
    active.set(Math.max(0, active.get() - 1));
    if (active.get() === 0) scheduleOnRN(onSettle, camera.get());
  };
  const pinch = Gesture.Pinch()
    .onStart(event => {
      begin();
      fingers.set({ count: event.numberOfPointers, scale: event.scale, x: event.focalX, y: event.focalY });
    })
    .onUpdate(event => {
      const was = fingers.get();
      const now = { count: event.numberOfPointers, scale: event.scale, x: event.focalX, y: event.focalY };
      fingers.set(now);
      if (was) camera.set(coverCamera(pinchCamera(camera.get(), was, now), content, view, most, now.x, now.y));
    })
    .onEnd(() => {
      fingers.set(null);
      finish();
    });
  const pan = Gesture.Pan()
    .maxPointers(1)
    .onStart(event => {
      begin();
      dragged.set({ x: event.translationX, y: event.translationY });
    })
    .onUpdate(event => {
      const was = dragged.get();
      dragged.set({ x: event.translationX, y: event.translationY });
      if (fingers.get()) return;
      const from = camera.get();
      camera.set(coverCamera({ s: from.s, x: from.x + event.translationX - was.x, y: from.y + event.translationY - was.y }, content, view, most));
    })
    .onEnd(finish);
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDistance(MIN_TAP)
    .onEnd(event => {
      if (active.get() > 0 || moved.get()) return;
      const now = camera.get();
      leaveHome();
      stopFollowing();
      glideTo(coverCamera(scaleAbout(now, now.s * DOUBLE_TAP_ZOOM, event.x, event.y), content, view, most, event.x, event.y));
    });
  const tap = Gesture.Tap()
    .maxDistance(TAP_REACH)
    .onBegin(event => {
      moved.set(false);
      const now = camera.get();
      onSpot.set(spots.some(([x, y]) => Math.max(Math.abs(now.x + x * now.s - event.x), Math.abs(now.y + y * now.s - event.y)) <= MIN_TAP / 2));
    })
    .onEnd(() => { if (onTap && !moved.get() && !onSpot.get()) scheduleOnRN(onTap); });
  const style = useAnimatedStyle(() => {
    const now = seen.get();
    return { transform: [{ translateX: now.x }, { translateY: now.y }, { scale: now.s }] };
  });
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, Gesture.Exclusive(doubleTap, tap))}>
      <View style={{ width, height, overflow: 'hidden', direction: 'ltr' }}>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: content.width, height: content.height, transformOrigin: 'left top' }, style]}>{children}</Animated.View>
        {over?.(seen)}
      </View>
    </GestureDetector>
  );
}
