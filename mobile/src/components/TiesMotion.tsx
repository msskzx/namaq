import { useState } from 'react';
import type { ViewProps, ViewStyle } from 'react-native';
import { Path } from 'react-native-svg';
import Animated, { useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { turnTime, useTurn, type Turn } from '@/lib/hooks/useTurn';
import { arrowHead, ARROW, edge, type Point } from '@/lib/tiesLayout';
import { glide, part, settle } from '@/ui/motion';

export type Box = { x: number; y: number; w: number; h: number };

const SLIDE = 520;
const JOIN = SLIDE - 60;
const JOINING = 220;
const OPEN = 350;
const DRAW = JOIN + 200;
const DRAWING = 360;
const NEXT = 140;
const SPREAD = 420;
const NAMED = 160;
const SMALL = 0.92;
const LENGTH = DRAW + DRAWING + SPREAD + NAMED;

const AnimatedPath = Animated.createAnimatedComponent(Path);

export type TiesTurn = { at: SharedValue<number>; turn: Turn };

export const useTiesTurn = (nth: number, asked: { id?: string; still?: boolean }) => useTurn(nth, LENGTH, asked);

export function useKept<Raw, Drawn>(key: string, raw: Raw, draw: (raw: Raw, last?: Drawn) => Drawn) {
  const [held, setHeld] = useState<{ key: string; raw: Raw; nth: number; now: Drawn; before?: Drawn }>(() => ({ key, raw, nth: 1, now: draw(raw) }));
  if (held.key === key && held.raw === raw) return held;
  const same = held.key === key;
  const next = { key, raw, nth: same ? held.nth : held.nth + 1, now: draw(raw, held.now), before: same ? held.before : held.now };
  setHeld(next);
  return next;
}

export const drawnFrom = (order: number, count: number, opening: boolean) => (opening ? OPEN : DRAW) + order * Math.min(NEXT, SPREAD / Math.max(1, count - 1));

export function TiesFrame({ box, height, before, at, turn, style, children }: TiesTurn & { box: ReturnType<typeof useTiesTurn>['box']; height: number; before?: number; style: ViewStyle; children: React.ReactNode }) {
  const tall = useAnimatedStyle(() => {
    const gone = glide(part(turnTime(at.get(), turn), 0, SLIDE));
    return { height: before === undefined ? height : before + (height - before) * gone };
  });
  return <Animated.View ref={box} collapsable={false} style={[style, tall]}>{children}</Animated.View>;
}

export function MovedPart({ to, was, joins, says, strength, at, turn, style, ...view }: TiesTurn & Omit<ViewProps, 'style'> & { to: Point; was?: Point; joins?: boolean; says?: number; strength: number; style: ViewStyle }) {
  const [dx, dy] = was ? [was.x - to.x, was.y - to.y] : [0, 0];
  const look = useAnimatedStyle(() => {
    const now = turnTime(at.get(), turn);
    const left = 1 - glide(part(now, 0, SLIDE));
    const come = joins ? part(now, JOIN, JOINING) : says === undefined ? 1 : part(now, says + DRAWING * 0.45, NAMED);
    return { opacity: strength * come, transform: [{ translateX: dx * left }, { translateY: dy * left }, { scale: joins ? SMALL + (1 - SMALL) * settle(come) : 1 }] };
  });
  return <Animated.View {...view} style={[style, look]} />;
}

export function TieStroke({ from, to, wasFrom, wasTo, draws, color, strength, dash, at, turn }: TiesTurn & { from: Box; to: Box; wasFrom?: Box; wasTo?: Box; draws?: number; color: string; strength: number; dash?: string }) {
  const [p0, q0] = [wasFrom ?? from, wasTo ?? to];
  const drawn = (at: number) => {
    'worklet';
    const now = turnTime(at, turn);
    const gone = glide(part(now, 0, SLIDE));
    const between = (a: Box, b: Box) => ({ x: a.x + (b.x - a.x) * gone, y: a.y + (b.y - a.y) * gone, w: a.w + (b.w - a.w) * gone, h: a.h + (b.h - a.h) * gone });
    const p = between(p0, from);
    const q = between(q0, to);
    const a = edge(p, q, p.w / 2, p.h / 2);
    const end = edge(q, p, q.w / 2, q.h / 2);
    const long = Math.hypot(end.x - a.x, end.y - a.y) || 1;
    const u = { x: (end.x - a.x) / long, y: (end.y - a.y) / long };
    const reach = long * (draws === undefined ? 1 : settle(part(now, draws, DRAWING)));
    const { back, head } = arrowHead({ x: a.x + u.x * reach, y: a.y + u.y * reach }, u);
    return { line: `M${a.x} ${a.y}L${back.x} ${back.y}`, head: `M${head.split(' ').join('L')}Z`, opacity: reach > ARROW || draws === undefined ? strength : 0 };
  };
  const line = useAnimatedProps(() => { const now = drawn(at.get()); return { d: now.line, strokeOpacity: now.opacity }; });
  const head = useAnimatedProps(() => { const now = drawn(at.get()); return { d: now.head, fillOpacity: now.opacity }; });
  return <>
    <AnimatedPath stroke={color} strokeWidth={2} strokeDasharray={dash} animatedProps={line} />
    <AnimatedPath fill={color} animatedProps={head} />
  </>;
}
