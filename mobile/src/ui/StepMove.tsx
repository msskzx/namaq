import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useLater } from '@/lib/hooks/useLater';
import type { Palette } from '@/lib/theme';
import { part } from '@/ui/motion';
import { Tap } from '@/ui/Tap';

const TURN = 140;
const LANDED = 80;
const FADE = { cover: 140, turn: 180, uncover: 220, length: 360 };

export type StepMove = {
  clock: SharedValue<number>;
  from: number | null;
  faded: boolean;
  start: (from: number, length: number | null, turn: () => void) => void;
  end: () => void;
  stop: () => void;
};

export function useStepMove(): StepMove {
  const clock = useSharedValue(0);
  const [moving, setMoving] = useState<{ from: number; faded: boolean } | null>(null);
  const later = useLater();
  const run = useRef<{ turn: (() => void) | null; landing: boolean } | null>(null);
  const clear = () => { run.current = null; setMoving(null); };
  const turn = () => {
    const act = run.current?.turn;
    if (run.current) run.current.turn = null;
    act?.();
  };
  const land = () => {
    if (!run.current || run.current.landing) return;
    run.current.landing = true;
    turn();
    later.after(LANDED, () => { clock.set(0); later.nextFrame(clear); });
  };
  return {
    clock, from: moving?.from ?? null, faded: !!moving?.faded,
    start: (at, length, next) => {
      const lasts = length ?? FADE.length;
      run.current = { turn: next, landing: false };
      setMoving({ from: at, faded: length === null });
      clock.set(0);
      clock.set(withTiming(lasts, { duration: lasts, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, finished => { if (finished) scheduleOnRN(land); }));
      later.after(length === null ? FADE.turn : TURN, turn);
    },
    end: () => { if (run.current) { clock.set(Number.MAX_SAFE_INTEGER); land(); } },
    stop: () => { later.cancel(); clock.set(0); clear(); },
  };
}

export function MoveStage({ move, palette, children }: { move: StepMove; palette: Palette; children: ReactNode }) {
  const { clock, faded } = move;
  const idle = move.from === null;
  const seen = useAnimatedStyle(() => {
    const at = clock.get();
    return { opacity: at === 0 ? 0 : faded ? part(at, 0, FADE.cover) * (1 - part(at, FADE.uncover, FADE.length - FADE.uncover)) : 1 };
  });
  return (
    <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents={idle ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, { zIndex: idle ? -1 : 1, direction: 'ltr', overflow: 'hidden', backgroundColor: palette.paper }, seen]}>
      {faded ? null : children}
      <Tap tabIndex={-1} onPress={move.end} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

export type Motion = (at: number) => ViewStyle;

export function Moved({ clock, motion, style, children }: { clock: SharedValue<number>; motion: Motion; style?: ViewStyle; children?: ReactNode }) {
  const moved = useAnimatedStyle(() => motion(clock.get()));
  return <Animated.View pointerEvents="none" style={[style, moved]}>{children}</Animated.View>;
}
