import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import type { Move } from '@/lib/moveHints';
import { dark, SHADE } from '@/lib/theme';
import { BEATS, chevronAt, DRAG, handAt, RISE, STILL } from './gestureMoves';
import { HIDE, SHOW } from './motion';
import { Text } from './Text';

const HAND = 'M6 14V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0 2 2 0 0 1 4 1 2 2 0 0 1 4 1v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z';
const KNUCKLES = 'M10 9v2.5M14 9.5V12M18 10.5v2';
const HAND_SIZE = 52;
const TIP = { x: 8, y: 3.5 };
const PALM = 80;
const SPOT = 76;
const RING = 25;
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
const ABOVE_HAND = 60;
const BESIDE_HAND = 76;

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

function Hand({ move, beat }: { move: Move; beat: SharedValue<number> }) {
  const place = useAnimatedStyle(() => {
    const { x, y, shown } = handAt(move, beat.get());
    return { opacity: shown, transform: [{ translateX: x }, { translateY: y }] };
  });
  const ripple = useAnimatedStyle(() => {
    const { spread, lit } = handAt(move, beat.get());
    return { opacity: lit, transform: [{ scale: 0.3 + 0.7 * spread }] };
  });
  const press = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.09 * Math.min(1, handAt(move, beat.get()).press) }] }));
  const ring = useAnimatedProps(() => ({ strokeDashoffset: ROUND * (1 - handAt(move, beat.get()).ring) }));
  const unit = HAND_SIZE / 24;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, place]}>
      <Animated.View style={[{ position: 'absolute', left: -WIDE, top: -WIDE }, ripple]}>
        <Svg width={2 * WIDE} height={2 * WIDE}>
          <Circle cx={WIDE} cy={WIDE} r={WIDE - 3} stroke={dark.paper} strokeOpacity={0.75} strokeWidth={5} fill="none" />
          <Circle cx={WIDE} cy={WIDE} r={WIDE - 3} stroke={dark.ink} strokeWidth={2.5} fill="none" />
        </Svg>
      </Animated.View>
      {move === 'hold' && (
        <Svg width={SPOT} height={SPOT} style={{ position: 'absolute', left: -SPOT / 2, top: -SPOT / 2 }}>
          <RingPath cx={SPOT / 2} cy={SPOT / 2} r={RING} stroke={dark.ink} strokeWidth={5} fill="none" strokeDasharray={`${ROUND} ${ROUND}`} transform={`rotate(-90 ${SPOT / 2} ${SPOT / 2})`} animatedProps={ring} />
        </Svg>
      )}
      <Animated.View style={[{ position: 'absolute', left: -TIP.x * unit, top: -TIP.y * unit, transformOrigin: `${TIP.x * unit}px ${TIP.y * unit}px` }, press]}>
        <Svg width={HAND_SIZE} height={HAND_SIZE} viewBox="0 0 24 24"><Path d={HAND} fill={dark.ink} stroke={dark.paper} strokeWidth={0.7} strokeLinejoin="round" /><Path d={KNUCKLES} stroke={dark.paper} strokeWidth={0.7} strokeLinecap="round" /></Svg>
      </Animated.View>
    </Animated.View>
  );
}

function Band({ beat }: { beat: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const { x, press } = handAt('words', beat.get());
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

export function PointingHand() {
  const beat = useSharedValue(0);
  useBeat('tap', beat, useReducedMotion());
  return <Animated.View entering={FadeIn.duration(SHOW.duration)} exiting={FadeOut.duration(HIDE.duration)}><Hand move="tap" beat={beat} /></Animated.View>;
}

export default function GestureHint({ move, label, spoken, at, beat }: { move: Move; label?: string; spoken: string; at?: { x: number; y: number }; beat: SharedValue<number> }) {
  const still = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  useBeat(move, beat, still);
  const edge = move === 'tap' ? NEAR_EDGE : EDGE;
  const x = Math.max(edge, Math.min(size.width - edge, at?.x ?? size.width / 2));
  const y = Math.min(size.height - PALM - PILL - EDGE, at?.y ?? size.height * (move === 'down' ? HIGH : label ? LOW : LOW_ALONE));
  const beside = !label && move === 'up';
  const chevrons = beside ? { left: BESIDE_HAND, top: CHEVRON_STEP - RISE / 2 } : { left: 0, top: move === 'up' ? -RISE - ABOVE_HAND : move === 'side' ? -ABOVE_HAND : RISE + PALM + ABOVE_HAND };
  return (
    <Animated.View entering={FadeIn.duration(SHOW.duration)} exiting={FadeOut.duration(HIDE.duration)} style={[StyleSheet.absoluteFill, { pointerEvents: 'none', direction: 'ltr' }]}
      onLayout={event => { const { width, height } = event.nativeEvent.layout; setSize({ width, height }); }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: SHADE.menuScrim }]} />
      {size.height > 0 && <>
        <View accessible={!label} accessibilityLabel={label ? undefined : spoken} style={{ position: 'absolute', left: beside ? x - BESIDE_HAND / 2 : x, top: y, width: PALM, height: PALM }}>
          {move === 'words' && <Band beat={beat} />}
          {TURN[move] && <View style={{ position: 'absolute', ...chevrons, transform: [{ rotate: TURN[move] }] }}>{CHEVRONS.map(index => <Chevron key={index} index={index} beat={beat} still={still} />)}</View>}
          <Hand move={move} beat={beat} />
        </View>
        {label ? <View style={{ position: 'absolute', left: 0, right: 0, top: y + PALM + (move === 'down' ? RISE + 2 * ABOVE_HAND : 0), alignItems: 'center' }}>
          <View accessible accessibilityLabel={spoken} style={{ minHeight: PILL, justifyContent: 'center', paddingHorizontal: 22, borderRadius: PILL / 2, borderWidth: 1, borderColor: dark.rule, backgroundColor: dark.paperDeep }}>
            <Text style={{ color: dark.ink, fontSize: 20, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
          </View>
        </View> : null}
      </>}
    </Animated.View>
  );
}
