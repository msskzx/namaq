import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import type { Move } from '@/lib/moveHints';
import { dark, light, SHADE } from '@/lib/theme';
import { BEATS, chevronAt, DRAG, dotAt, RISE, rippleAt, STILL } from './gestureMoves';
import { HIDE, SHOW } from './motion';
import { Text } from './Text';

const DOT = 7;
const RIM = 2;
const RIPPLES = [0, 1];
const PALM = 80;
const SPOT = 64;
const RING = 22;
const ROUND = 2 * Math.PI * RING;
const CHEVRONS = [0, 1, 2];
const CHEVRON_STEP = 20;
const PILL = 50;
const LOW = 0.7;
const LOW_ALONE = 0.66;
const EDGE = 110;
const NEAR_EDGE = 30;
const HIGH = 0.3;
const TURN: Partial<Record<Move, string>> = { up: '0deg', side: '90deg', down: '180deg' };
const ABOVE_DOT = 60;
const BESIDE_DOT = 76;

const WIDE = 28;

const RingPath = Animated.createAnimatedComponent(Circle);

function Chevron({ index, beat, still }: { index: number; beat: SharedValue<number>; still: boolean }) {
  const style = useAnimatedStyle(() => ({ opacity: still ? 1 : chevronAt(index, beat.get()) }));
  return (
    <Animated.View style={[{ position: 'absolute', left: -20, top: -index * CHEVRON_STEP }, style]}>
      <Svg width={40} height={22} viewBox="0 0 40 22"><Path d="M5 18 20 5l15 13" stroke={dark.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Animated.View>
  );
}

function Ripple({ index, move, beat, colour }: { index: number; move: Move; beat: SharedValue<number>; colour: string }) {
  const ring = useAnimatedProps(() => {
    const { spread, lit } = rippleAt(index, move, beat.get());
    return { r: DOT + (WIDE - DOT) * spread, opacity: lit };
  });
  return <RingPath cx={SPOT / 2} cy={SPOT / 2} stroke={colour} strokeWidth={1.5} fill="none" animatedProps={ring} />;
}

function Dot({ move, beat, colour = light.card, rim }: { move: Move; beat: SharedValue<number>; colour?: string; rim?: string }) {
  const place = useAnimatedStyle(() => {
    const { x, y, shown } = dotAt(move, beat.get());
    return { opacity: shown, transform: [{ translateX: x }, { translateY: y }] };
  });
  const hold = useAnimatedProps(() => ({ strokeDashoffset: ROUND * (1 - dotAt(move, beat.get()).ring) }));
  return (
    <Animated.View style={[{ position: 'absolute', left: -SPOT / 2, top: -SPOT / 2 }, place]}>
      <Svg width={SPOT} height={SPOT}>
        {RIPPLES.map(index => <Ripple key={index} index={index} move={move} beat={beat} colour={colour} />)}
        {move === 'hold' && <RingPath cx={SPOT / 2} cy={SPOT / 2} r={RING} stroke={colour} strokeWidth={3} fill="none" strokeDasharray={`${ROUND} ${ROUND}`} transform={`rotate(-90 ${SPOT / 2} ${SPOT / 2})`} animatedProps={hold} />}
        <Circle cx={SPOT / 2} cy={SPOT / 2} r={DOT} fill={colour} stroke={rim} strokeWidth={rim ? RIM : 0} />
      </Svg>
    </Animated.View>
  );
}

function Band({ beat }: { beat: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const { x, press } = dotAt('words', beat.get());
    return { opacity: 0.3 * press, width: DRAG / 2 - x + 24, left: x - 12 };
  });
  return <Animated.View style={[{ position: 'absolute', top: -17, height: 34, borderRadius: 6, backgroundColor: dark.ink }, style]} />;
}

const useBeat = (move: Move, beat: SharedValue<number>, still: boolean) => {
  useOnChange([move, still, beat], () => {
    beat.set(still ? STILL[move] : 0);
    if (!still) beat.set(withRepeat(withTiming(1, { duration: BEATS[move], easing: Easing.linear }), -1));
  });
  useOnLeave(() => cancelAnimation(beat));
};

export const onPicture = (scheme: 'light' | 'dark') => ({ colour: light.card, rim: scheme === 'light' ? light.ink : undefined });

export function TapDot({ colour, rim }: { colour: string; rim?: string }) {
  const beat = useSharedValue(0);
  useBeat('tap', beat, useReducedMotion());
  return <Animated.View entering={FadeIn.duration(SHOW.duration)} exiting={FadeOut.duration(HIDE.duration)}><Dot move="tap" beat={beat} colour={colour} rim={rim} /></Animated.View>;
}

export default function GestureHint({ move, label, spoken, at, beat }: { move: Move; label?: string; spoken: string; at?: { x: number; y: number }; beat: SharedValue<number> }) {
  const still = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  useBeat(move, beat, still);
  const edge = move === 'tap' ? NEAR_EDGE : EDGE;
  const x = Math.max(edge, Math.min(size.width - edge, at?.x ?? size.width / 2));
  const y = Math.min(size.height - PALM - PILL - EDGE, at?.y ?? size.height * (move === 'down' ? HIGH : label ? LOW : LOW_ALONE));
  const beside = !label && move === 'up';
  const chevrons = beside ? { left: BESIDE_DOT, top: CHEVRON_STEP - RISE / 2 } : { left: 0, top: move === 'up' ? -RISE - ABOVE_DOT : move === 'side' ? -ABOVE_DOT : RISE + PALM + ABOVE_DOT };
  return (
    <Animated.View entering={FadeIn.duration(SHOW.duration)} exiting={FadeOut.duration(HIDE.duration)} style={[StyleSheet.absoluteFill, { pointerEvents: 'none', direction: 'ltr' }]}
      onLayout={event => { const { width, height } = event.nativeEvent.layout; setSize({ width, height }); }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: SHADE.menuScrim }]} />
      {size.height > 0 && <>
        <View accessible={!label} accessibilityLabel={label ? undefined : spoken} style={{ position: 'absolute', left: beside ? x - BESIDE_DOT / 2 : x, top: y, width: PALM, height: PALM }}>
          {move === 'words' && <Band beat={beat} />}
          {TURN[move] && <View style={{ position: 'absolute', ...chevrons, transform: [{ rotate: TURN[move] }] }}>{CHEVRONS.map(index => <Chevron key={index} index={index} beat={beat} still={still} />)}</View>}
          <Dot move={move} beat={beat} />
        </View>
        {label ? <View style={{ position: 'absolute', left: 0, right: 0, top: y + PALM + (move === 'down' ? RISE + 2 * ABOVE_DOT : 0), alignItems: 'center' }}>
          <View accessible accessibilityLabel={spoken} style={{ minHeight: PILL, justifyContent: 'center', paddingHorizontal: 22, borderRadius: PILL / 2, borderWidth: 1, borderColor: dark.rule, backgroundColor: dark.paperDeep }}>
            <Text style={{ color: dark.ink, fontSize: 20, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
          </View>
        </View> : null}
      </>}
    </Animated.View>
  );
}
