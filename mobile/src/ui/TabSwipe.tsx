import { useMemo, type ReactNode } from 'react';
import { useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { holdTabSwipe, LEAVE, START, InTabSwipe, pull, settleOn, shownWhile, slideX, slotOf, tabSlide, useInTabSwipe } from '@/lib/tabSwipe';
import { useLatest } from '@/lib/hooks/useLatest';
import { hiddenProps } from '@/ui/motion';

const SETTLE = { duration: 220, easing: Easing.out(Easing.cubic) };

export function SwipeTabs({ onSlot, onStart, children }: { onSlot: (slot: number) => void; onStart: (slot: number) => void; children: ReactNode }) {
  const { width } = useWindowDimensions();
  const landed = useLatest(onSlot);
  const began = useLatest(onStart);
  const pan = useMemo(() => {
    const land = (slot: number) => landed.current(slot);
    const start = (slot: number) => began.current(slot);
    const { base, drag, allowed, held, touchX, touchY } = tabSlide;
    return Gesture.Pan()
      .manualActivation(true)
      .onTouchesDown((event, state) => {
        const touch = event.allTouches[0];
        if (!allowed.get() || !touch || drag.get() !== 0) { state.fail(); return; }
        touchX.set(touch.absoluteX);
        touchY.set(touch.absoluteY);
      })
      .onTouchesMove((event, state) => {
        const touch = event.allTouches[0];
        if (!touch || event.numberOfTouches > 1 || held.get()) { state.fail(); return; }
        if (Math.abs(touch.absoluteY - touchY.get()) > LEAVE) state.fail();
        else if (Math.abs(touch.absoluteX - touchX.get()) > START) state.activate();
      })
      .onStart(() => { scheduleOnRN(start, base.get()); })
      .onUpdate(event => { drag.set(pull(base.get(), event.translationX)); })
      .onEnd(event => {
        const from = base.get();
        const to = settleOn(from, event.translationX, event.velocityX, width);
        drag.set(withTiming((to - from) * width, SETTLE, done => {
          if (!done) return;
          base.set(to);
          drag.set(0);
          if (to !== from) scheduleOnRN(land, to);
        }));
      });
  }, [width, landed, began]);
  return (
    <InTabSwipe.Provider value>
      <GestureDetector gesture={pan}>
        <Animated.View style={{ flex: 1 }}>{children}</Animated.View>
      </GestureDetector>
    </InTabSwipe.Provider>
  );
}

export function TabSlide({ tab, open, children }: { tab: string; open: boolean; children: ReactNode }) {
  const { width } = useWindowDimensions();
  const slot = slotOf(tab);
  const style = useAnimatedStyle(() => {
    const base = tabSlide.base.get();
    const drag = tabSlide.drag.get();
    const shown = shownWhile(base, slot, drag);
    return {
      opacity: shown ? 1 : 0,
      transform: [{ translateX: shown ? slideX(base, slot, drag, width) : 0 }],
    };
  });
  return <Animated.View {...hiddenProps(!open)} style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}

export function useTabSwipeHold() {
  const inTabs = useInTabSwipe();
  return useMemo(() => {
    if (!inTabs) return null;
    return Gesture.Manual()
      .onTouchesDown(() => { holdTabSwipe(true); })
      .onTouchesUp((event, state) => { if (event.numberOfTouches === 0) state.fail(); })
      .onTouchesCancelled((_, state) => { state.fail(); })
      .onFinalize(() => { holdTabSwipe(false); });
  }, [inTabs]);
}

export function HoldTabSwipe({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const hold = useTabSwipeHold();
  if (!hold) return style ? <View style={style}>{children}</View> : children;
  return <GestureDetector gesture={hold}><View collapsable={false} style={style}>{children}</View></GestureDetector>;
}
