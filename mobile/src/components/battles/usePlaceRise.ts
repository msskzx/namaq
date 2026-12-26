import { useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import type Animated from 'react-native-reanimated';
import { cancelAnimation, scrollTo, useAnimatedRef, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { glide, part, settle, HIDE } from '@/ui/motion';
import { EDGE, keepsUp, STEP, zoomAtRise } from '@/lib/placeRise';

const ZOOM_IN = { duration: 520, easing: glide };
const ZOOM_OUT = { duration: 420, easing: glide };
const RISE = { duration: 420, easing: settle };
const FALL = { duration: 320, easing: settle };
const TOP_FROM = 0.55;
const PEEK_KEPT = 0.7;
const CORNER = 18;

export type RiseStage = 'peek' | 'moving' | 'open';

export function usePlaceRise({ picked, travel, peek, onPutAway }: { picked: string | undefined; travel: number; peek: number; onPutAway: () => void }) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<RiseStage>('peek');
  const [name, setName] = useState(picked);
  useAdjustOn([picked], () => {
    if (picked) setName(picked);
    setStage('peek');
  });
  const up = useSharedValue(0);
  const rise = useSharedValue(0);
  const zoomed = useSharedValue(0);
  const scrolled = useSharedValue(0);
  const list = useAnimatedRef<Animated.ScrollView>();
  const from = useSharedValue(1);
  const pulling = useSharedValue(false);
  const zoom = useDerivedValue(() => zoomAtRise(rise.get(), zoomed.get()));
  const timed = (timing: typeof RISE) => (reduced ? { ...timing, duration: 0 } : timing);
  const [zoomIn, zoomOut, risen, fallen, away] = [ZOOM_IN, ZOOM_OUT, RISE, FALL, HIDE].map(timed);
  useOnChange([picked, peek > 0], () => {
    const open = stage === 'open';
    rise.set(open ? 1 : 0);
    zoomed.set(open ? 1 : 0);
    if (stage === 'moving') setStage('peek');
    if (open) up.set(1); else up.set(withTiming(picked && peek > 0 ? 1 : 0, picked ? risen : away));
  });
  const toPage = () => {
    'worklet';
    rise.set(withTiming(1, risen, done => {
      if (!done) return;
      zoomed.set(1);
      scheduleOnRN(setStage, 'open');
    }));
  };
  const toPeek = () => {
    'worklet';
    rise.set(withTiming(0, fallen, done => {
      if (!done) return;
      scheduleOnRN(setStage, 'peek');
      zoomed.set(withTiming(0, zoomOut));
    }));
  };
  const open = () => {
    if (stage !== 'peek') return;
    setStage('moving');
    zoomed.set(withTiming(1, zoomIn, done => { if (done) toPage(); }));
  };
  const lower = () => {
    if (stage === 'peek') return;
    cancelAnimation(zoomed);
    list.current?.scrollTo({ y: 0, animated: !reduced });
    setStage('moving');
    toPeek();
  };
  const lift = Gesture.Pan()
    .activeOffsetY([-STEP, STEP])
    .onStart(() => {
      cancelAnimation(zoomed);
      cancelAnimation(rise);
      from.set(rise.get());
    })
    .onUpdate(({ translationY }) => {
      const at = from.get() - translationY / travel;
      if (at > 0 && rise.get() === 0) scheduleOnRN(setStage, 'moving');
      rise.set(Math.min(1, Math.max(0, at)));
      up.set(at < 0 ? Math.max(0, 1 + (at * travel) / peek) : 1);
    })
    .onEnd(({ velocityY }) => {
      if (rise.get() > 0) {
        if (keepsUp(rise.get(), velocityY)) toPage(); else toPeek();
        return;
      }
      scheduleOnRN(setStage, 'peek');
      zoomed.set(withTiming(0, zoomOut));
      if (keepsUp(up.get(), velocityY, PEEK_KEPT)) up.set(withTiming(1, fallen)); else scheduleOnRN(onPutAway);
    });
  const pull = Gesture.Pan()
    .enabled(stage === 'open')
    .activeOffsetY(STEP)
    .failOffsetY(-STEP)
    .failOffsetX([-STEP, STEP])
    .onStart(() => {
      pulling.set(scrolled.get() <= 0);
      if (!pulling.get()) return;
      cancelAnimation(rise);
      from.set(rise.get());
      zoomed.set(0);
    })
    .onUpdate(({ translationY }) => {
      if (!pulling.get()) return;
      rise.set(Math.min(1, Math.max(0, from.get() - translationY / travel)));
      scrollTo(list, 0, 0, false);
    })
    .onEnd(({ velocityY }) => {
      if (!pulling.get()) return;
      pulling.set(false);
      if (keepsUp(rise.get(), velocityY)) toPage(); else toPeek();
    });
  const edge = Gesture.Pan()
    .enabled(stage === 'open')
    .hitSlop({ right: 0, width: EDGE })
    .activeOffsetX(-STEP)
    .onEnd(({ translationX, velocityX }) => { if (translationX < -EDGE * 2 || velocityX < -500) scheduleOnRN(lower); });
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - rise.get()) * travel + (1 - up.get()) * peek }] }));
  const corners = useAnimatedStyle(() => {
    const round = CORNER * (1 - rise.get());
    return { borderTopLeftRadius: round, borderTopRightRadius: round };
  });
  const top = useAnimatedStyle(() => ({ opacity: part(rise.get(), TOP_FROM, 1 - TOP_FROM) }));
  return { name, stage, open, lower, list, zoom, scrolled, lift, pull, edge, sheet, corners, top };
}

export type PlaceRise = ReturnType<typeof usePlaceRise>;
