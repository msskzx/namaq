import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { turnTime, type Turn } from '@/lib/hooks/useTurn';
import { part } from '@/ui/motion';

const COME = 260;
const FROM_SIZE = 0.86;
const SWELL = 360;
const SWOLLEN = 0.07;

export type Growth = { at: SharedValue<number>; turn: Turn };

export function GrownNode({ growth, from, meeting = false, children }: { growth?: Growth; from?: number; meeting?: boolean; children: React.ReactNode }) {
  if (!growth || from === undefined) return <>{children}</>;
  return <Coming growth={growth} from={from} meeting={meeting}>{children}</Coming>;
}

function Coming({ growth: { at, turn }, from, meeting, children }: { growth: Growth; from: number; meeting: boolean; children: React.ReactNode }) {
  const look = useAnimatedStyle(() => {
    const now = turnTime(at.get(), turn);
    const come = part(now, from, COME);
    const swell = meeting ? SWOLLEN * Math.sin(Math.PI * part(now, from + COME, SWELL)) : 0;
    return { opacity: come, transform: [{ scale: FROM_SIZE + (1 - FROM_SIZE) * come + swell }] };
  });
  return <Animated.View testID="grown-node" style={look}>{children}</Animated.View>;
}

export function GrownLine({ growth, from, length, color, grows }: { growth: Growth; from: number; length: number; color: string; grows: 'up' | 'left' | 'right' }) {
  const { at, turn } = growth;
  const look = useAnimatedStyle(() => {
    const grown = part(turnTime(at.get(), turn), from, length);
    return { transform: [grows === 'up' ? { scaleY: grown } : { scaleX: grown }] };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: color, transformOrigin: grows === 'up' ? 'bottom' : grows === 'left' ? 'right' : 'left' }, look]} />;
}
