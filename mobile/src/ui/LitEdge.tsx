import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { turnTime, type Turn } from '@/lib/hooks/useTurn';
import { part } from '@/ui/motion';
import { CARD } from '@/lib/theme';

const LIGHT = 160;
const SWELL = 360;
const SWOLLEN = 0.07;

export type Light = { at: SharedValue<number>; turn: Turn };

export default function LitEdge({ light, from, color, meeting = false, children }: { light?: Light; from?: number; color: string; meeting?: boolean; children: React.ReactNode }) {
  if (!light || from === undefined) return <>{children}</>;
  return <Lit light={light} from={from} color={color} meeting={meeting}>{children}</Lit>;
}

function Lit({ light: { at, turn }, from, color, meeting, children }: { light: Light; from: number; color: string; meeting: boolean; children: React.ReactNode }) {
  const edge = useAnimatedStyle(() => ({ opacity: part(turnTime(at.get(), turn), from, LIGHT) }));
  const swell = useAnimatedStyle(() => ({ transform: [{ scale: meeting ? 1 + SWOLLEN * Math.sin(Math.PI * part(turnTime(at.get(), turn), from, SWELL)) : 1 }] }));
  return (
    <Animated.View style={swell}>
      {children}
      <Animated.View testID="lit-edge" pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: CARD.borderRadius, borderWidth: meeting ? 2 : 1, borderColor: color }, edge]} />
    </Animated.View>
  );
}

export function LitLine({ light, from, length, color, grows }: { light?: Light; from?: number; length: number; color: string; grows: 'up' | 'left' | 'right' }) {
  if (!light || from === undefined) return null;
  return <Growing light={light} from={from} length={length} color={color} grows={grows} />;
}

function Growing({ light: { at, turn }, from, length, color, grows }: { light: Light; from: number; length: number; color: string; grows: 'up' | 'left' | 'right' }) {
  const look = useAnimatedStyle(() => {
    const grown = part(turnTime(at.get(), turn), from, length);
    return { transform: [grows === 'up' ? { scaleY: grown } : { scaleX: grown }] };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: color, transformOrigin: grows === 'up' ? 'bottom' : grows === 'left' ? 'right' : 'left' }, look]} />;
}
