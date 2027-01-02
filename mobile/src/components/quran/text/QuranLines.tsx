import { cutBandRuns } from '@shared/quran/quranText/bands';
import { Fragment, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { FadeEdge } from '@/ui/FadeCut';
import { part } from '@/ui/motion';
import { SEAM } from '@/ui/WordBand';
import { Text } from '@/ui/Text';
import { QURAN_FONT, type Palette } from '@/lib/theme';
import { breakLines, linesAround } from '@/lib/pageZoom';
import { FLOW_LINE, WORD_GAP } from '@shared/quran/quranText/flow';
import { mushafText } from '@shared/quran/mushafText';

export function QuranLine({ spread, width, scale = 1, gap, origin = 'right', children }: { spread: boolean; width: number; scale?: number; gap: number;
  origin?: 'right' | 'center'; children: ReactNode }) {
  return (
    <View style={spread
      ? { width: width / scale, flexShrink: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', transform: [{ scaleX: scale }], transformOrigin: origin }
      : { flexDirection: 'row', alignItems: 'center', gap }}>
      {children}
    </View>
  );
}

const BASE = 40;
const BAND_ROUND = 4;
const MEASURE_ROOM = 100 * BASE;
const widths = new Map<string, number>();
const ELLIPSIS = '…';

export type Piece<W> = { text: string; bold: boolean; words: W[]; newLine?: boolean };

const paragraphs = (pieces: { newLine?: boolean }[]) => pieces.reduce<[number, number][]>((list, piece, at) =>
  piece.newLine || !list.length ? [...list, [at, at + 1]] : [...list.slice(0, -1), [list[list.length - 1][0], at + 1]], []);

const runsOf = (from: number, to: number, tone: (at: number) => string | undefined, cut: (at: number) => boolean) =>
  cutBandRuns(Array.from({ length: to - from }, (_, i) => tone(from + i)), at => cut(from + at)).map(run => ({ ...run, start: from + run.from, end: from + run.to }));

export function SweptBand({ sweep, from, share, style }: { sweep: SharedValue<number>; from: number; share: number; style: ViewStyle }) {
  const grown = useAnimatedStyle(() => ({ transform: [{ scaleX: part(sweep.get(), from, share) }] }));
  return <Animated.View testID="swept-band" pointerEvents="none" style={[StyleSheet.absoluteFill, style, { transformOrigin: 'right' }, grown]} />;
}

export type Tail<W> = { head: Piece<W>; tail: Piece<W> };

const widthKey = (piece: { text: string; bold: boolean }, scale: number) => `${scale}${piece.bold ? 'b' : 'r'}${piece.text}`;

const START = [[0, 0]] as const;

export default function QuranLines<W>({ pieces, size, color, draw, band, sweep, tailOf, center = false, lines, fade, ground, around = START, label, guess = 0 }: { pieces: Piece<W>[]; size: number; color: string;
  draw: (piece: Piece<W>, at: number) => ReactNode;
  band?: (piece: Piece<W>) => string | undefined;
  sweep?: SharedValue<number>;
  tailOf?: (piece: Piece<W>) => Tail<W> | null;
  center?: boolean;
  lines?: number;
  fade?: Palette;
  ground?: string;
  around?: readonly (readonly [number, number])[];
  label?: string;
  guess?: number }) {
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(guess);
  const [, setKnown] = useState(0);
  const key = (piece: { text: string; bold: boolean }) => widthKey(piece, fontScale);
  const splits = pieces.map(piece => tailOf?.(piece) ?? null);
  const parts = splits.flatMap(split => (split ? [split.head, split.tail] : []));
  const tails = pieces.map((piece, at) => {
    const split = splits[at];
    return split && !band?.(piece) && band?.(split.head) && !band(split.tail) ? split : null;
  });
  const unknown = [...new Map([...pieces, ...parts, { text: ELLIPSIS, bold: false }].filter(piece => !widths.has(key(piece))).map(piece => [key(piece), piece])).values()];
  const learn = (piece: { text: string; bold: boolean }) => (event: LayoutChangeEvent) => {
    widths.set(key(piece), event.nativeEvent.layout.width);
    setKnown(widths.size);
  };
  const gap = WORD_GAP * size;
  const line = size * FLOW_LINE * fontScale;
  const sized = (piece: { text: string; bold: boolean }) => ((widths.get(key(piece)) ?? 0) * size) / BASE;
  const span = (from: number, to: number) => pieces.slice(from, to).reduce((sum, piece) => sum + sized(piece), 0) + (to - from - 1) * gap;
  const toneAt = (at: number) => band?.(pieces[at]) ?? (tails[at] ? band?.(tails[at].head) : undefined);
  const ready = !unknown.length && width > 0;
  const starts = ready ? paragraphs(pieces).flatMap(([from, to]) => breakLines(pieces.slice(from, to).map(sized), width, gap).map(at => at + from)) : [];
  const rows = starts.map((from, n) => ({ from, to: starts[n + 1] ?? pieces.length }));
  const cut = !!lines && rows.length > lines;
  const rowOf = (piece: number) => rows.findIndex(({ to }) => piece < to);
  const { top, count } = cut && fade ? linesAround(around.map(([from, to]) => [rowOf(from), rowOf(to)] as const), rows.length, lines) : { top: 0, count: rows.length };
  const below = top + count < rows.length;
  const room = width - gap - sized({ text: ELLIPSIS, bold: false });
  const fit = (from: number, to: number): number => to - from > 1 && span(from, to) > room ? fit(from, to - 1) : to;
  const shown = cut && fade ? rows.slice(top, top + count) : cut ? rows.slice(0, lines).map((row, n) => n === lines - 1 ? { ...row, to: fit(row.from, row.to) } : row) : rows;
  const swept = sweep ? shown.flatMap(({ from, to }) => runsOf(from, to, toneAt, at => !!tails[at]).filter(run => run.tone).map(run => ({ start: run.start, length: span(run.start, run.end) }))) : [];
  const sweptLength = swept.reduce((sum, run) => sum + run.length, 0);
  const sweptTo = (start: number) => swept.filter(run => run.start < start).reduce((sum, run) => sum + run.length, 0) / sweptLength;
  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ direction: 'rtl', minHeight: line }}
      accessible={!!label} accessibilityLabel={label}>
      {unknown.length > 0 && (
        <View style={{ position: 'absolute', top: 0, right: 0, width: 0, height: 0, overflow: 'hidden', opacity: 0 }} pointerEvents="none"
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', top: 0, right: 0, width: MEASURE_ROOM, alignItems: 'flex-end' }}>
            {unknown.map(piece => (
              <View key={key(piece)} onLayout={learn(piece)}>
                <Text style={{ fontFamily: QURAN_FONT, fontSize: BASE, fontWeight: piece.bold ? '700' : 'normal' }}>{mushafText(piece.text)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      {shown.map(({ from, to }, n) => {
        const more = cut && !fade && n === shown.length - 1;
        const last = (n === shown.length - 1 && !below) || !!pieces[to]?.newLine;
        const drawn = span(from, to);
        const spread = drawn > width || (!center && !last);
        return (
          <View key={n} style={{ height: line, flexDirection: 'row', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start' }}>
            <QuranLine spread={spread} width={width} scale={Math.min(1, width / drawn)} gap={0} origin={center ? 'center' : 'right'}>
              {runsOf(from, to, toneAt, at => !!tails[at]).map(({ start, end, tone, before: meets, after: meetsNext }, k, runs) => {
                const room = spread ? { flexGrow: 1 } : { width: gap };
                const spacer = (at: number) => <View key={`${at}-`} style={room} />;
                const before = runs[k - 1]?.tone;
                const meeting = (at: number, right: string, left: string) => (
                  <View key={`${at}-`} style={{ ...room, alignSelf: 'stretch' }}>
                    <View style={{ position: 'absolute', top: 0, bottom: 0, right: -SEAM, left: '50%', backgroundColor: right }} />
                    <View style={{ position: 'absolute', top: 0, bottom: 0, left: -SEAM, right: '50%', backgroundColor: left }} />
                  </View>
                );
                const tail = tone ? tails[end - 1] : null;
                const drawn = Array.from({ length: end - start }, (_, i) => [i > 0 && spacer(start + i),
                  <Fragment key={start + i}>{draw(tail && start + i === end - 1 ? tail.head : pieces[start + i], start + i)}</Fragment>]);
                const basis = spread && end - start > 1 ? pieces.slice(start, end).reduce((sum, piece, i) => sum + sized(tail && start + i === end - 1 ? tail.head : piece), 0) : undefined;
                const right = meets ? 0 : BAND_ROUND, left = meetsNext ? 0 : BAND_ROUND;
                const corners = { borderTopRightRadius: right, borderBottomRightRadius: right, borderTopLeftRadius: left, borderBottomLeftRadius: left };
                return [
                  k > 0 && (meets && before ? meeting(start, before, tone!) : spacer(start)),
                  tone
                    // see R0074
                    ? <View key={`r${start}`} style={{ flexGrow: spread ? end - start - 1 : 0, width: basis, flexDirection: 'row', alignItems: 'center', ...(sweep ? null : { backgroundColor: tone, ...corners }) }}>
                      {sweep && <SweptBand sweep={sweep} from={sweptTo(start)} share={span(start, end) / sweptLength} style={{ backgroundColor: tone, ...corners }} />}
                      {drawn}
                    </View>
                    : drawn,
                  tail && <Fragment key={`t${end}`}>{draw(tail.tail, end - 1)}</Fragment>,
                ];
              })}
              {more && <View style={{ width: gap }} />}
              {more && <Text style={{ fontFamily: QURAN_FONT, fontSize: size, lineHeight: line, color }}>{ELLIPSIS}</Text>}
            </QuranLine>
          </View>
        );
      })}
      {fade && top > 0 && <FadeEdge height={line} palette={fade} side="top" tone={ground} />}
      {fade && below && <FadeEdge height={line} palette={fade} tone={ground} />}
    </View>
  );
}
