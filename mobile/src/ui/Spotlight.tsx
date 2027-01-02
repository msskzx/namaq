import { StyleSheet, useWindowDimensions } from 'react-native';
import { useIsFocused } from 'expo-router';
import Animated, { makeMutable, measure, useAnimatedProps, useAnimatedRef, useAnimatedStyle, useFrameCallback, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { light, SHADE, usePalette } from '@/lib/theme';
import { TapDot } from './GestureHint';
import { HIDE, SHOW } from './motion';

const PAGE_SETTLED = 450;
const ROUND = 16;
const AROUND = 6;
const NOTHING = { x: 0, y: 0, width: 0, height: 0, dotX: 0, dotY: 0 };

const target = makeMutable(NOTHING);
const shown = makeMutable(0);
let holder: object | null = null;

const ShadePath = Animated.createAnimatedComponent(Path);

export type Lights = 'this' | 'across' | 'two' | 'down';

type Lit = { lights: Lights; dotBelow?: number };

export const SpotlightOn = (lit: Lit) => (useIsFocused() ? <Held {...lit} /> : null);

function Held({ lights, dotBelow }: Lit) {
  const ref = useAnimatedRef<Animated.View>();
  const { width, height } = useWindowDimensions();
  useOnChange([ref], () => {
    holder = ref;
    shown.set(0);
    shown.set(withDelay(PAGE_SETTLED, withTiming(1, SHOW)));
  });
  useOnLeave(() => {
    if (holder !== ref) return;
    holder = null;
    shown.set(withTiming(0, HIDE));
  });
  useFrameCallback(() => {
    const at = measure(ref);
    if (!at) return;
    const room = dotBelow !== undefined ? AROUND : 0;
    const wide = lights !== 'this';
    const tall = lights === 'down' ? height + ROUND - at.pageY : lights === 'two' ? 2 * at.height : at.height;
    const now = { x: wide ? -ROUND : at.pageX - room, y: at.pageY - room, width: wide ? width + 2 * ROUND : at.width + 2 * room, height: tall + 2 * room, dotX: at.pageX + at.width / 2, dotY: dotBelow !== undefined ? at.pageY + at.height + dotBelow : 0 };
    const was = target.get();
    if (now.y > height || now.y + now.height < 0) { if (was.width) target.set(NOTHING); return; }
    if (now.x !== was.x || now.y !== was.y || now.width !== was.width || now.height !== was.height || now.dotX !== was.dotX) target.set(now);
  });
  return <Animated.View ref={ref} collapsable={false} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} />;
}

export default function Spotlight() {
  const { scheme } = usePalette();
  const { width, height } = useWindowDimensions();
  const style = useAnimatedStyle(() => ({ opacity: target.get().width ? shown.get() : 0 }));
  const shade = useAnimatedProps(() => {
    const { x, y, width: w, height: h } = target.get();
    const r = Math.min(ROUND, w / 2, h / 2);
    return { d: `M0 0H${width}V${height}H0Z M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z` };
  });
  const dot = useAnimatedStyle(() => {
    const { dotX, dotY } = target.get();
    return { opacity: dotY ? 1 : 0, transform: [{ translateX: dotX }, { translateY: dotY }] };
  });
  return (
    <Animated.View testID="spotlight" style={[StyleSheet.absoluteFill, { pointerEvents: 'none', direction: 'ltr' }, style]}>
      <Svg width={width} height={height}><ShadePath animatedProps={shade} fillRule="evenodd" fill={scheme === 'dark' ? SHADE.spotlight : SHADE.scrim} /></Svg>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, dot]}><TapDot colour={light.card} rim={scheme === 'light' ? light.ink : undefined} /></Animated.View>
    </Animated.View>
  );
}
