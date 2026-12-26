import { useCallback, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector, type GestureType } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { landingPage, MAX_ZOOM, settleZoom } from '@/lib/pageZoom';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';
import { useBeforePaint } from '@/lib/hooks/useBeforePaint';
import { useOnLeave } from '@/lib/hooks/useOnLeave';

const PULL = 70;
const PULL_FLICK = 600;
const HOME_EDGE = 24;
const TURN = 220;

type Props = {
  page: number;
  count: number;
  width: number;
  height: number;
  onPage: (page: number) => void;
  onMove: () => void;
  render: (page: number) => ReactNode;
  ready?: (page: number) => boolean;
  onPull?: () => void;
  onLift?: () => void;
  zoom?: number;
  onZoom?: (zoom: number, focalY: number) => void;
  backEdge?: boolean;
  scrollTop?: number;
  scroll?: GestureType;
  onPinch?: (on: boolean) => void;
  hold?: boolean;
};

export default function ReaderPager({ page, count, width, height, onPage, onMove, render, ready = () => true, onPull, onLift, zoom = 1, onZoom, backEdge, scrollTop = 0, scroll, onPinch, hold = false }: Props) {
  const offset = useSharedValue((page - 1) * width);
  const from = useSharedValue(0);
  const settled = useSharedValue(page);
  const pinching = useSharedValue(false);
  const stretch = useSharedValue(1);
  const focal = useSharedValue({ x: 0, y: 0 });

  const laidOut = useRef(width);
  useBeforePaint([page, width, offset, settled], () => {
    if (!width) return;
    const target = (page - 1) * width;
    if (laidOut.current !== width) {
      laidOut.current = width;
      offset.set(target);
    } else if (settled.get() !== page) {
      offset.set(Math.abs(settled.get() - page) === 1 ? withTiming(target, { duration: TURN }) : target);
    }
    settled.set(page);
  });

  useOnLeave(() => onPinch?.(false));

  useBeforePaint([zoom, stretch], () => { stretch.set(1); });

  const arrive = useCallback((next: number) => {
    settled.set(next);
    onPage(next);
  }, [onPage, settled]);

  const last = (count - 1) * width;
  const pan = Gesture.Pan()
    .enabled(!hold)
    .maxPointers(1)
    .hitSlop(backEdge ? BACK_EDGE_SLOP : {})
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onStart(() => {
      from.set(offset.get());
      scheduleOnRN(onMove);
    })
    .onUpdate(event => {
      const next = from.get() + event.translationX;
      offset.set(next < 0 ? next / 4 : next > last ? last + (next - last) / 4 : next);
    })
    .onEnd((event, success) => {
      scheduleOnRN(onMove);
      const at = Math.round(from.get() / width);
      const target = success && !pinching.get() ? landingPage(at, event.translationX, event.velocityX, width, count) : at;
      offset.set(withTiming(target * width, { duration: TURN }));
      if (target !== at) scheduleOnRN(arrive, target + 1);
    });

  const pull = Gesture.Pan()
    .enabled(!!onPull && zoom === 1 && !hold)
    .maxPointers(1)
    .activeOffsetY(24)
    .failOffsetX([-16, 16])
    .onStart(() => scheduleOnRN(onMove))
    .onEnd((event, success) => {
      scheduleOnRN(onMove);
      if (onPull && success && !pinching.get() && (event.translationY > PULL || event.velocityY > PULL_FLICK)) scheduleOnRN(onPull);
    });

  const lift = Gesture.Pan()
    .enabled(!!onLift && zoom === 1 && !hold)
    .maxPointers(1)
    .hitSlop({ bottom: -HOME_EDGE })
    .activeOffsetY(-24)
    .failOffsetX([-16, 16])
    .onStart(() => scheduleOnRN(onMove))
    .onEnd((event, success) => {
      scheduleOnRN(onMove);
      if (onLift && success && !pinching.get() && (-event.translationY > PULL || -event.velocityY > PULL_FLICK)) scheduleOnRN(onLift);
    });

  const pinch = Gesture.Pinch()
    .enabled(!!onZoom)
    .onStart(event => {
      pinching.set(true);
      focal.set({ x: event.focalX, y: event.focalY });
      scheduleOnRN(onMove);
      if (onPinch) scheduleOnRN(onPinch, true);
    })
    .onUpdate(event => {
      stretch.set(Math.min(MAX_ZOOM, Math.max(0.9, zoom * event.scale)) / zoom);
    })
    .onFinalize(() => {
      if (pinching.get() && onPinch) scheduleOnRN(onPinch, false);
      pinching.set(false);
    })
    .onEnd(() => {
      scheduleOnRN(onMove);
      const next = settleZoom(zoom * stretch.get());
      if (next === zoom) stretch.set(withTiming(1, { duration: 150 }));
      else if (onZoom) scheduleOnRN(onZoom, next, focal.get().y);
    });
  if (scroll) pinch.simultaneousWithExternalGesture(scroll);

  const track = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const preview = useAnimatedStyle(() => {
    const k = stretch.get();
    return { transform: [{ translateX: focal.get().x * (1 - k) }, { translateY: focal.get().y * (1 - k) }, { scale: k }] };
  });
  const shown = [page - 1, page, page + 1].filter(at => at >= 1 && at <= count && (at === page || ready(page) || ready(at)));
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, Gesture.Race(pan, pull, lift))} touchAction={onPull || onLift ? 'none' : 'pan-y'}>
      <View style={{ width, height, overflow: 'hidden' }}>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width, height, direction: 'ltr' }, track]}>
          {shown.map(at => (
            <View key={at} aria-hidden={at !== page} style={{ position: 'absolute', top: at === page ? 0 : scrollTop, left: -(at - 1) * width, width, height: at === page ? height : height - scrollTop, overflow: 'hidden' }}>
              <Animated.View style={[{ width, transformOrigin: 'left top', direction: 'rtl' }, at === page ? preview : null]}>
                {render(at)}
              </Animated.View>
            </View>
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
