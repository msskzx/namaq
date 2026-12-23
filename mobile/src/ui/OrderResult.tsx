import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { glide, part, settle, useAnswerClock } from '@/ui/motion';
import { num } from '@shared/quran/arabicNumber';
import { placesBefore, trayResults, type BoxResult } from '@shared/quiz/orderTray';
import { CARD, type Palette } from '@/lib/theme';

export const ROW = 44;
export const GAP = 6;
export const NUMBER = 30;
const ROW_PAD = 12;
const EDGE_W = 1.5;
const INNER_GAP = 10;
const NOTE = 28;
const UNBOUND = 1000;
const LINES_GAP = 10;

const WIDEN = 250;
const MARK = { from: 260, length: 180 };
const GO = 800;
const MOVE = 520;
const TURN = 70;
const TURNS = 280;
const NAME = 200;

export function useOrderClock(answered: boolean, right: readonly string[], picked: string | undefined) {
  const moved = placesBefore(right, picked).some((from, at) => from !== at);
  return useAnswerClock(answered, moved ? GO + TURNS + MOVE + NAME : MARK.from + MARK.length);
}

function ResultNote({ clock, children }: { clock: SharedValue<number>; children: React.ReactNode }) {
  const look = useAnimatedStyle(() => {
    const shown = settle(part(clock.get(), 0, WIDEN));
    return { opacity: shown, maxHeight: shown === 1 ? UNBOUND : shown * NOTE, marginTop: (shown - 1) * LINES_GAP };
  });
  return <Animated.View style={[{ overflow: 'hidden' }, look]}>{children}</Animated.View>;
}

function PlaceNumber({ n, clock, palette }: { n: number; clock: SharedValue<number>; palette: Palette }) {
  const look = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - settle(part(clock.get(), 0, WIDEN))) * (ROW_PAD + EDGE_W) }] }));
  return (
    <Animated.View style={[{ minHeight: ROW, flexDirection: 'row', alignItems: 'center', paddingHorizontal: ROW_PAD + EDGE_W }, look]}>
      <Text style={{ color: palette.muted, fontSize: 15, width: NUMBER }}>{num(n)}</Text>
    </Animated.View>
  );
}

function ResultRow({ each, at, from, turn, step, label, clock, palette }: { each: BoxResult; at: number; from: number; turn: number; step: number; label: (value: string) => string;
  clock: SharedValue<number>; palette: Palette }) {
  const color = each.state === 'right' ? palette.green : each.state === 'wrong' ? palette.miss : palette.rule;
  const start = GO + turn;
  const box = useAnimatedStyle(() => {
    const now = clock.get();
    return {
      marginRight: (1 - settle(part(now, 0, WIDEN))) * (NUMBER + GAP),
      borderColor: interpolateColor(part(now, MARK.from, MARK.length), [0, 1], [palette.rule, color]),
      transform: [{ translateY: (from - at) * step * (1 - glide(part(now, start, MOVE))) }],
    };
  });
  const name = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - settle(part(clock.get(), 0, WIDEN))) * (NUMBER + INNER_GAP) }] }));
  const mark = useAnimatedStyle(() => ({ opacity: from === at ? part(clock.get(), MARK.from, MARK.length) : part(clock.get(), start + MOVE, NAME) }));
  return (
    <Animated.View style={[{ minHeight: ROW, flexDirection: 'row', alignItems: 'center', gap: INNER_GAP, paddingHorizontal: ROW_PAD, borderWidth: EDGE_W, backgroundColor: palette.card, ...CARD }, box]}>
      <View style={{ width: NUMBER }} />
      <Animated.View style={[{ flex: 1 }, name]}><Text style={{ color: each.state === 'empty' ? palette.muted : palette.ink, fontSize: 18 }}>{label(each.right)}</Text></Animated.View>
      <Animated.View style={mark}>
        {each.state === 'right' ? <Check size={18} color={color} />
          : each.state === 'wrong' ? <Text style={{ color, fontSize: 14, textDecorationLine: 'line-through' }}>{label(each.given!)}</Text>
          : <Text style={{ color: palette.muted, fontSize: 14 }}>لم تضعها</Text>}
      </Animated.View>
    </Animated.View>
  );
}

export default function OrderResult({ right, picked, numbers, label, clock, palette, onBox, taps = 'اضغط أي سورة لترى بطاقتها.', children }: { right: readonly string[]; picked: string | undefined; numbers: readonly number[];
  label: (value: string) => string; clock: SharedValue<number>; palette: Palette; onBox?: (surah: number) => void; taps?: string; children?: React.ReactNode }) {
  const all = trayResults(right, picked);
  const before = placesBefore(right, picked);
  const missed = all.filter(each => each.state !== 'right').length;
  const movers = before.flatMap((from, at) => (from === at ? [] : [at]));
  const apart = Math.min(TURN, TURNS / Math.max(1, movers.length - 1));
  const [tall, setTall] = useState(ROW);
  return (
    <>
      <Text style={{ color: missed ? palette.miss : palette.green, fontSize: 16, textAlign: 'right' }}>
        {missed ? `${num(all.length - missed)} من ${num(all.length)} في مكانها.` : 'كلها في مكانها.'}
      </Text>
      {onBox && <ResultNote clock={clock}><Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{taps}</Text></ResultNote>}
      {children}
      <View style={{ gap: GAP }}>
        {numbers.map((n, i) => (
          <Tap key={n} onPress={onBox ? () => onBox(n) : undefined} accessibilityRole={onBox ? 'button' : undefined} onLayout={i === 0 ? event => setTall(event.nativeEvent.layout.height) : undefined}
            accessibilityLabel={`${num(n)} ${label(all[i].right)}، ${all[i].state === 'right' ? 'في مكانها' : all[i].state === 'wrong' ? `وضعت ${label(all[i].given!)}` : 'لم تضعها'}`}
            style={{ zIndex: Math.abs(before[i] - i) }}>
            <ResultRow each={all[i]} at={i} from={before[i]} turn={Math.max(0, movers.indexOf(i)) * apart} step={tall + GAP} label={label} clock={clock} palette={palette} />
          </Tap>
        ))}
        <View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { gap: GAP, zIndex: numbers.length }]}>
          {numbers.map(n => <PlaceNumber key={n} n={n} clock={clock} palette={palette} />)}
        </View>
      </View>
    </>
  );
}
