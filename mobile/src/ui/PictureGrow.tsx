import { useRef, useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { noteStage, placeNow, type Box, type Growth } from '@/lib/pictureOpen';
import { useBackHeld } from '@/lib/hooks/useBackHeld';
import { useLater } from '@/lib/hooks/useLater';
import { useLatest } from '@/lib/hooks/useLatest';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { glide } from './motion';

const GROW = { duration: 440, easing: glide };
const SHRINK = { duration: 380, easing: glide };
const UNCOVER = { duration: 420, easing: glide };
const COVER = { duration: 200, easing: glide };
const PAGE_CHANGES = 60;
const LONGEST_LOAD = 1500;
const LONGEST_PICTURE = 300;
const SHAPE = 9 / 16;
const LAST_FADE = 0.12;

const mix = (from: number, to: number, at: number) => {
  'worklet';
  return from + (to - from) * at;
};

export default function PictureGrow() {
  const { width, height } = useWindowDimensions();
  const [growth, setGrowth] = useState<Growth>();
  const [held, setHeld] = useState(false);
  const busy = useRef(false);
  const waiting = useRef<(() => void) | undefined>(undefined);
  const mounted = useRef<Growth | undefined>(undefined);
  const later = useLater();
  const at = useSharedValue(0);
  const seen = useSharedValue(0);
  const leaving = useSharedValue(false);
  const [box, setBox] = useState<Box>({ x: 0, y: 0, width, height });
  useBackHeld(held);
  const holds = (spot: Box) => spot.width > 0 && spot.x >= -1 && spot.x + spot.width <= width + 1 && spot.y < height && spot.y + spot.height > 0;
  const hold = (on: boolean) => { busy.current = on; setHeld(on); };
  const loaded = () => {
    const run = waiting.current;
    waiting.current = undefined;
    if (run) { later.cancel(); run(); }
  };
  const drop = () => { mounted.current = undefined; setGrowth(undefined); hold(false); };
  const cleared = () => { if (!busy.current) drop(); };
  const mount = (next: Growth, run: () => void) => {
    if (mounted.current === next) { run(); return; }
    mounted.current = next;
    seen.set(0);
    waiting.current = run;
    setGrowth(next);
    setBox(next.box);
    later.after(LONGEST_PICTURE, loaded);
  };
  const uncover = () => {
    if (!busy.current) return;
    later.cancel();
    hold(false);
    seen.set(withTiming(0, UNCOVER, finished => { if (finished) scheduleOnRN(cleared); }));
  };
  const opened = (open: () => void) => { open(); later.after(LONGEST_LOAD, uncover); };
  const left = (from: Growth, leave: () => void) => {
    leave();
    later.after(PAGE_CHANGES, () => placeNow(from, spot => {
      if (spot) { setBox(spot); at.set(withTiming(0, SHRINK, () => { scheduleOnRN(drop); })); }
      else seen.set(withTiming(0, UNCOVER, () => { scheduleOnRN(drop); }));
    }));
  };
  const stage = useLatest({
    busy: () => busy.current,
    holds,
    grow: (next: Growth, open: () => void) => {
      hold(true);
      mount(next, () => {
        leaving.set(false);
        at.set(0);
        seen.set(1);
        at.set(withTiming(1, GROW, () => { scheduleOnRN(opened, open); }));
      });
    },
    uncover: (page: Growth) => { if (page === mounted.current && !leaving.get()) uncover(); },
    shrink: (next: Growth, leave: () => void) => {
      hold(true);
      mount(next, () => {
        leaving.set(true);
        at.set(1);
        seen.set(withTiming(1, COVER, () => { scheduleOnRN(left, next, leave); }));
      });
    },
  });
  useWhileOpen(() => noteStage({
    busy: () => stage.current.busy(),
    holds: spot => stage.current.holds(spot),
    grow: (next, open) => stage.current.grow(next, open),
    uncover: page => stage.current.uncover(page),
    shrink: (next, leave) => stage.current.shrink(next, leave),
  }));
  const frame = useAnimatedStyle(() => {
    const p = at.get();
    return {
      opacity: seen.get() * (leaving.get() ? Math.min(1, p / LAST_FADE) : 1),
      left: mix(box.x, 0, p), top: mix(box.y, 0, p), width: mix(box.width, width, p), height: mix(box.height, height, p),
    };
  });
  const image = useAnimatedStyle(() => {
    const p = at.get(), w = mix(box.width, width, p), h = mix(box.height, height, p);
    const wide = Math.max(w, h * SHAPE), tall = wide / SHAPE;
    return { left: (w - wide) / 2, top: (h - tall) / 2, width: wide, height: tall };
  });
  const drawing = useAnimatedStyle(() => {
    const p = at.get();
    return { left: (mix(box.width, width, p) - box.width) / 2, top: (mix(box.height, height, p) - box.height) / 2 };
  });
  if (!growth) return null;
  const { key, picture } = growth;
  return (
    <View pointerEvents={held ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, { direction: 'ltr' }]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View key={key} style={[{ position: 'absolute', overflow: 'hidden', backgroundColor: picture.ground }, frame]}>
        {'image' in picture ? (
          <Animated.View style={[{ position: 'absolute' }, image]}>
            <Image source={picture.image} onLoad={loaded} fadeDuration={0} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        ) : <Animated.View onLayout={loaded} style={[{ position: 'absolute', direction: 'rtl', width: box.width, height: box.height }, drawing]}>{picture.drawing}</Animated.View>}
      </Animated.View>
    </View>
  );
}
