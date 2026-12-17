import { useRef } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { HadithWord } from '@shared/scenes/umarText';
import { MovingText, Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { UI_FONT, UMAR_ART } from '@/lib/theme';
import { leaving, mix, on, past, FAINT, REVEAL, RISE, sceneLine, type Box, type Frame, type Placed, type Slots } from './model';

export * from './model';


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
