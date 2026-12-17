import { useRef } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { HadithWord } from '@shared/scenes/umarText';
import { MovingText, Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { WORD_REVEAL } from '@shared/scenes/umar';
import { UI_FONT, UMAR_ART } from '@/lib/theme';

export type When = Record<string, number>;
export type Frame = { W: number; H: number; top: number; bottom: number; side: number; spineX: number; colRight: number; colTop: number; colBottom: number; colMid: number;
  rowH: number; colW: number; kMax: number; big: number; umarBig: number; text: number; title: number; line: number; small: number; bigRight: number; pSpine: number; pRight: number;
  areaL: number; areaR: number; mid: number; person: number; nameSize: number; nameRow: number; later: Record<'zuhri' | 'rashidun' | 'ashara' | 'mahbub', number>;
  grid: Grid; quick: boolean; film: boolean; when: When; end: number };
export type Grid = { left: number; right: number; top: number; bottom: number; cols: number; gutter: number; colW: number; row: number; rows: number };
export type Placed = { x: number; y: number; s: number; o: number; red: number };
export type Box = { x: number; y: number; w: number; h: number };

export const NO_BOX: Box = { x: 0, y: 0, w: 0, h: 0 };
export const GRID_COLS = 6;
const MODULE = 28;

export const gridOf = (W: number, left: number, right: number, top: number, bottom: number): Grid => {
  const gutter = Math.round(Math.max(8, W * 0.03));
  const rows = Math.max(1, Math.round((bottom - top) / MODULE));
  return { left, right, top, bottom, cols: GRID_COLS, gutter, colW: (W - left - right - (GRID_COLS - 1) * gutter) / GRID_COLS, row: (bottom - top) / rows, rows };
};
export const onRow = (f: Frame, y: number) => { 'worklet'; const g = f.grid; return g.top + Math.round((y - g.top) / g.row) * g.row; };
export const centredOnRow = (f: Frame, top: number, tall: number) => { 'worklet'; return onRow(f, top + tall / 2) - tall / 2; };

export function GridLines({ f }: { f: Frame }) {
  const g = f.grid;
  const cols = Array.from({ length: g.cols }, (_, c) => f.W - g.right - (c + 1) * g.colW - c * g.gutter);
  const rows = Array.from({ length: g.rows + 1 }, (_, r) => g.top + r * g.row);
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }}>
      {cols.map(x => <View key={`c${x}`} style={{ position: 'absolute', left: x, width: g.colW, top: g.top, height: g.bottom - g.top, backgroundColor: UMAR_ART.gridFill, borderLeftWidth: 1, borderRightWidth: 1, borderColor: UMAR_ART.grid }} />)}
      {rows.map(y => <View key={`r${y}`} style={{ position: 'absolute', left: g.left, right: g.right, top: y, height: 1, backgroundColor: UMAR_ART.grid }} />)}
    </View>
  );
}
export const REVEAL = WORD_REVEAL;
export const RISE = 18;
export const FAINT = 0.3;
export const PUSH = 0.6;
export const LEAVE = 0.2;
export const APP_SPAN = 0.65;

export const ease = (x: number) => { 'worklet'; const c = Math.max(0, Math.min(1, x)); return c < 0.5 ? 8 * c ** 4 : 1 - (-2 * c + 2) ** 4 / 2; };
export const LEAVING = 0.3;
export const leaving = (f: Frame, now: number, key: string) => { 'worklet'; return f.quick ? (now >= f.when[key] ? 1 : 0) : ease((now - f.when[key]) / LEAVING); };
export const after = (t: number, at: number, span: number, quick: boolean) => { 'worklet'; return quick ? (t >= at ? 1 : 0) : ease((t - at) / span); };
export const at = (f: Frame, now: number, time: number, seconds: number) => { 'worklet'; return after(now, time, f.film ? seconds : APP_SPAN, f.quick); };
export const on = (f: Frame, now: number, key: string, seconds: number) => { 'worklet'; return at(f, now, f.when[key], seconds); };
export const mix = (a: number, b: number, k: number) => { 'worklet'; return a + (b - a) * k; };
export const past = (f: Frame, now: number, key: string) => { 'worklet'; return now >= f.when[key]; };
export const pushOffset = (f: Frame, now: number, into: string, out?: string) => {
  'worklet';
  return (1 - on(f, now, into, PUSH)) * f.H * 0.3 - (out ? on(f, now, out, PUSH) * f.H * 0.3 : 0);
};
export function sceneLine(size: number) {
  'worklet';
  return Math.ceil(size * 2.4);
}

export type Slots<T> = (i: number, value: T) => void;

export function useSlots<T>(shared: SharedValue<T[]>): Slots<T> {
  const local = useRef<T[] | null>(null);
  return (i, value) => {
    const next = [...(local.current ?? shared.get())];
    next[i] = value;
    local.current = next;
    shared.set(next);
  };
}

export const boxOf = (event: LayoutChangeEvent): Box => {
  const { x, y, width, height } = event.nativeEvent.layout;
  return { x, y, w: width, h: height };
};

export function Word({ text, size, color, tint = UMAR_ART.red, tail, f, t, place, width, hidden }: { text: string; size: number; color: string; tint?: string; tail?: string; f: Frame;
  t: SharedValue<number>; place: (w: number, now: number) => Placed; width?: SharedValue<number>; hidden?: boolean }) {
  const own = useSharedValue(0);
  const seen = width ?? own;
  const line = sceneLine(size);
  const style = useAnimatedStyle(() => {
    const p = place(seen.get(), t.get());
    return { opacity: p.o, transform: [{ translateX: p.x - f.W }, { translateY: p.y - line / 2 }, { scale: p.s }] };
  });
  const tinted = useAnimatedStyle(() => ({ color: interpolateColor(place(seen.get(), t.get()).red, [0, 1], [color, tint]) }));
  const look = { fontFamily: UI_FONT, fontSize: size, lineHeight: line, textAlign: 'right' as const };
  const suffix = tail ? <Text style={{ fontFamily: UI_FONT, fontSize: size * 0.55, color: UMAR_ART.ink }}>{` ${tail}`}</Text> : null;
  return (
    <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden}
      style={[{ position: 'absolute', right: 0, top: 0, height: line, transformOrigin: 'right center' }, style]}>
      <View onLayout={(event: LayoutChangeEvent) => seen.set(event.nativeEvent.layout.width)}>
        <MovingText style={look} moving={tinted}>{text}{suffix}</MovingText>
      </View>
    </Animated.View>
  );
}

export function Fade({ t, f, from, to, style, children, hidden }: { t: SharedValue<number>; f: Frame; from?: string; to?: string; style: object; children: React.ReactNode; hidden?: boolean }) {
  const animated = useAnimatedStyle(() => {
    const now = t.get();
    const come = from ? on(f, now, from, REVEAL) : 1;
    return { opacity: come * (to ? 1 - leaving(f, now, to) : 1), transform: [{ translateY: (1 - come) * RISE }] };
  });
  return <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden} style={[{ position: 'absolute' }, style, animated]}>{children}</Animated.View>;
}

export function Rise({ t, f, when, span = REVEAL, rise = RISE, gone, dim, onLayout, children }: { t: SharedValue<number>; f: Frame; when: string; span?: number; rise?: number;
  gone?: string; dim?: string; onLayout?: (event: LayoutChangeEvent) => void; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const p = on(f, now, when, span);
    const left = gone && past(f, now, gone) ? 0 : 1;
    return { opacity: p * left * (dim ? mix(1, FAINT, on(f, now, dim, 0.5)) : 1), transform: [{ translateY: (1 - p) * rise }] };
  });
  return <Animated.View onLayout={onLayout} style={style}>{children}</Animated.View>;
}

export function Ref({ f, t, text, from, to, top }: { f: Frame; t: SharedValue<number>; text: string; from?: string; to?: string; top?: number }) {
  return (
    <Fade t={t} f={f} from={from} to={to} style={{ left: f.areaL, right: f.side, top: top ?? f.bottom - 18 }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 18, color: UMAR_ART.mute, textAlign: 'right' }}>{text.split(' · ').map(part => part.replaceAll(' ', '\u00a0')).join(' · ')}</Text>
    </Fade>
  );
}

export function HadithWords({ words, prefix, size, t, f, umar, style }: { words: readonly HadithWord[]; prefix: string; size: number; t: SharedValue<number>; f: Frame;
  umar?: (box: Box) => void; style?: object }) {
  return (
    <View style={[{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.3 }, style]}>
      {words.map((word, i) => (
        <View key={i} onLayout={word.umar && umar ? event => umar(boxOf(event)) : undefined}>
          <Rise t={t} f={f} when={`${prefix}${word.phrase}`} span={0.4} rise={RISE * 0.6}>
            <Preserved passage={word.words} quran={UMAR_ART.ink} selectable={false} style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: size * (f.film ? 1.75 : 1.95), color: word.name || word.red ? UMAR_ART.red : UMAR_ART.ink }} />
          </Rise>
        </View>
      ))}
    </View>
  );
}
