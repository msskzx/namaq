import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { turnTime, type Turn } from '@/lib/hooks/useTurn';
import { part, settle } from '@/ui/motion';

export const PUSH = 420;
export const SWELL = 360;
const SEEN = 0.4 * PUSH;
const SWOLLEN = 0.07;

export type Growth = { at: SharedValue<number>; turn: Turn };
type Grown = { growth?: Growth; from?: number };

export function GrownNode({ growth, from, first = false, meeting = false, children }: Grown & { first?: boolean; meeting?: boolean; children: React.ReactNode }) {
  if (!growth || from === undefined) return <>{children}</>;
  return <Coming growth={growth} from={first ? 0 : from} meeting={meeting}>{children}</Coming>;
}

function Coming({ growth: { at, turn }, from, meeting, children }: { growth: Growth; from: number; meeting: boolean; children: React.ReactNode }) {
  const look = useAnimatedStyle(() => {
    const now = turnTime(at.get(), turn);
    const swell = meeting ? SWOLLEN * Math.sin(Math.PI * part(now, from + PUSH, SWELL)) : 0;
    return { opacity: part(now, from, SEEN), transform: [{ scale: 1 + swell }] };
  });
  return <Animated.View testID="grown-node" style={look}>{children}</Animated.View>;
}

export function PushedDown({ growth, from, more, top, children }: Grown & { more: number; top: React.ReactNode; children: React.ReactNode }) {
  if (!growth || from === undefined) return <View style={{ alignItems: 'center' }}>{top}{children}</View>;
  return <Pushing growth={growth} from={from} more={more} top={top}>{children}</Pushing>;
}

function Pushing({ growth: { at, turn }, from, more, top, children }: { growth: Growth; from: number; more: number; top: React.ReactNode; children: React.ReactNode }) {
  const height = useSharedValue(0);
  const look = useAnimatedStyle(() => {
    const pushed = settle(part(turnTime(at.get(), turn), from, PUSH));
    return { opacity: height.get() || pushed === 1 ? 1 : 0, transform: [{ translateY: (pushed - 1) * (height.get() + more) }] };
  });
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ alignItems: 'center' }} onLayout={event => height.set(event.nativeEvent.layout.height)}>{top}</View>
      <Animated.View style={[{ alignItems: 'center' }, look]}>{children}</Animated.View>
    </View>
  );
}

export function CutTop({ growth, from, length, hidden, children }: Grown & { from: number; length: number; hidden: number; children: React.ReactNode }) {
  if (!growth) return <>{children}</>;
  return <Lowered growth={growth} from={from} length={length} hidden={hidden}>{children}</Lowered>;
}

function Lowered({ growth: { at, turn }, from, length, hidden, children }: { growth: Growth; from: number; length: number; hidden: number; children: React.ReactNode }) {
  const look = useAnimatedStyle(() => ({ transform: [{ translateY: hidden * (1 - part(turnTime(at.get(), turn), from, length + PUSH)) }] }));
  return <Animated.View style={look}>{children}</Animated.View>;
}

export function GrownLine({ growth, from, color, grows }: Grown & { color: string; grows: 'up' | 'left' | 'right' }) {
  if (!growth || from === undefined) return <View style={{ flex: 1, backgroundColor: color }} />;
  return <GrowingLine growth={growth} from={from} color={color} grows={grows} />;
}

function GrowingLine({ growth: { at, turn }, from, color, grows }: { growth: Growth; from: number; color: string; grows: 'up' | 'left' | 'right' }) {
  const look = useAnimatedStyle(() => {
    const grown = part(turnTime(at.get(), turn), from + PUSH / 2, PUSH / 2);
    return { transform: [grows === 'up' ? { scaleY: grown } : { scaleX: grown }] };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: color, transformOrigin: grows === 'up' ? 'bottom' : grows === 'left' ? 'right' : 'left' }, look]} />;
}
