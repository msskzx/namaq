import { useMemo, useState } from 'react';
import { ScrollView as PlainScroll, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Gesture, GestureDetector, ScrollView, type GestureType } from 'react-native-gesture-handler';
import { useFitReport, type OnFit } from '@/lib/useFit';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { num } from '@shared/quran/arabicNumber';
import type { Lane } from './TreeCard';
import { matrixOf, readId, surahNames, type MatrixAyah, type MatrixCell, type Presentation } from '@/lib/branches';
import { sharedMark } from '@/lib/marks';
import type { Size } from '@/lib/camera';
import { type Palette, CARD } from '@/lib/theme';
import { keysBetween, placesLabel } from '@shared/quran/branches';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import AyahPlace from './quran/text/AyahPlace';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';
import { Tap } from '@/ui/Tap';
import { CARD_FADE, useInsideCard } from '@/ui/Card';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useTabSwipeHold } from '@/ui/TabSwipe';
import { FadeEdge } from '@/ui/FadeCut';

type Props = {
  capped?: boolean;
  scrolls?: boolean;
  frameless?: boolean;
  onFit?: OnFit;
  presentation: Presentation; palette: Palette; view: Size; lane?: Lane; around: boolean; onTap: (ayahKeys: string[] | null) => void; onMove: () => void;
  footer?: React.ReactNode;
  pinFooter?: boolean;
  top?: number;
  bottom?: number;
  growth?: { now: Set<string> };
  reading?: boolean;
  onColumn?: () => void;
  inPager?: boolean;
  alongside?: GestureType;
  note?: (key: string) => React.ReactNode;
  badge?: (key: string) => React.ReactNode;
  below?: React.ReactNode;
  strip?: React.ReactNode;
  head?: React.ReactNode;
  after?: React.ReactNode;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void };


const SHARE = 0.86;
const GAP = 8;
const PAD = 12;
const EDGE = 16;
const SWIPE = 0.2;
const FLICK = 500;
const START = 12;
const NEVER = 100_000;

type Light = { lit: string | null; onWord: (link: string) => void };
type Read = { row: number; now: Set<string> };

function isLit(ayah: MatrixAyah, i: number, light?: Light, read?: Read) {
  const link = ayah.links?.get(i)?.link;
  if (link && light?.lit === link) return true;
  if (!read?.now.size) return false;
  return read.now.has(readId(read.row, ayah.key, i)) || !!(link && read.now.has(`link:${link}`));
}

const UNSEEN = { color: 'transparent' } as const;
function ayahRuns({ ayah, palette, light, read, shown = Infinity }: { ayah: MatrixAyah; palette: Palette; light?: Light; read?: Read; shown?: number }) {
  const [, number] = ayah.key.split(':').map(Number);
  return [
    ...ayah.words.map((word, i) => {
      const link = light && ayah.links?.get(i)?.link;
      if (i >= shown) return <AyahWords key={i} look={UNSEEN}>{`${i > 0 ? ' ' : ''}${word}`}</AyahWords>;
      return <AyahWords key={i} lit={isLit(ayah, i, light, read)} mark={sharedMark(ayah, i)} onPress={link ? () => light.onWord(link) : undefined}>{`${i > 0 ? ' ' : ''}${word}`}</AyahWords>;
    }),
    <AyahWords key="n" look={{ color: palette.muted, ...(ayah.words.length > shown ? UNSEEN : null) }}>{` ${num(number)} `}</AyahWords>,
  ];
}

export function Cell({ cell, at, palette, width, current, onPress, light, note, badge, still, read, tools, stacked = false, shown, around, reach }: { cell: MatrixCell; reach?: { left: number; right: number }; at: 'before' | 'ayah' | 'after'; palette: Palette; width: number; current: boolean;
  around?: { before: MatrixAyah[]; after: MatrixAyah[] };
  shown?: number;
  stacked?: boolean;
  onPress?: () => void; light?: Light; note?: Props['note']; badge?: Props['badge']; still?: boolean; read?: Read;
  tools?: React.ReactNode }) {
  if (!cell) return <View style={{ width }} />;
  const own = cell.ayat[0];
  const first = around?.before[0] ?? own;
  const last = around?.after[around.after.length - 1] ?? cell.ayat[cell.ayat.length - 1];
  const keys = cell.twins ? [own.key, ...cell.twins] : keysBetween(first.key, last.key);
  const muted = at !== 'ayah';
  const shownOf = (index: number) => shown === undefined ? undefined : shown - cell.ayat.slice(0, index).reduce((sum, item) => sum + item.words.length, 0);
  const tapped = current && !muted && light ? { lit: light.lit, onWord: (link: string) => { light.onWord(link); onPress?.(); } } : undefined;
  const mutedText = { color: palette.muted };
  const aroundOf = (ayat: MatrixAyah[], side: 'before' | 'after') => ayat.flatMap(ayah => [
    side === 'after' && ayah.basmala && <AyahWords key={`${ayah.key}b`} look={mutedText}>{`${ayah.basmala.join(' ')} `}</AyahWords>,
    ...ayahRuns({ ayah, palette }),
    side === 'before' && ayah.basmala && <AyahWords key={`${ayah.key}a`} look={mutedText}>{` ${ayah.basmala.join(' ')} `}</AyahWords>,
    ' ',
  ]);
  const basmala = first.basmala && <AyahFlow center color={palette.muted} menu={false}><AyahWords>{first.basmala.join(' ')}</AyahWords></AyahFlow>;
  const front = current && !still;
  const [ownSurah, ownNumber] = own.key.split(':').map(Number);
  const place = <AyahPlace keys={keys} at={own.key} read={front ? 'tap' : 'none'} label={`قراءة ${surahNames[ownSurah]} ${num(ownNumber)}`} note={at === 'before' ? 'قبلها' : at === 'after' ? 'بعدها' : undefined}
    mark={at === 'ayah' ? badge?.(own.key) : undefined} aside={front && tools ? <View style={{ justifyContent: 'center', paddingEnd: PAD }}>{tools}</View> : undefined} pad={PAD} style={stacked ? { marginRight: -(reach?.right ?? 0), marginLeft: -(reach?.left ?? 0) } : undefined} square={!stacked} palette={palette} />;
  return (
    // see R0055
    <View style={stacked ? { width } : { width, opacity: current ? 1 : 0.45, backgroundColor: palette.card, borderWidth: 1, borderColor: still ? palette.card : palette.rule, ...CARD, overflow: 'hidden' }}>
    {front && place}
    <Tap onPress={onPress} accessible={!!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={placesLabel(keys, surahNames)}>
      {!front && place}
      <View style={{ paddingHorizontal: stacked ? 0 : PAD, paddingVertical: 8 }}>
      {at === 'after' && basmala}
      {around ? <AyahFlow center color={palette.ink} menu={false}>
          {aroundOf(around.before, 'before')}
          {cell.ayat.flatMap((ayah, index) => [...ayahRuns({ ayah, palette, light: tapped, read, shown: shownOf(index) }), ' '])}
          {aroundOf(around.after, 'after')}
        </AyahFlow>
      : <AyahFlow center color={muted ? palette.muted : palette.ink} menu={false}>
          {cell.ayat.flatMap((ayah, index) => [...ayahRuns({ ayah, palette, light: tapped, read: muted ? undefined : read, shown: shownOf(index) }), ' '])}
        </AyahFlow>}
      {at === 'before' && basmala}
      {at === 'ayah' && note?.(own.key)}
      </View>
    </Tap>
    </View>
  );
}

export function MatrixShare({ presentation, palette, width }: { presentation: Presentation; palette: Palette; width: number }) {
  const matrix = useMemo(() => matrixOf(presentation, false), [presentation]);
  return (
    <View style={{ width, gap: 10 }}>
      {matrix.rows.map((row, r) => <Cell key={r} cell={row.ayah} at="ayah" palette={palette} width={width} current still onPress={() => {}} />)}
    </View>
  );
}

export default function MatrixCard({ capped = false, scrolls = !capped, frameless = false, onFit, presentation, palette, view, lane, around, onTap, onMove, footer, pinFooter = false, growth, reading, onColumn, inPager = false, alongside, note, badge, below, strip, head, after, onScroll, top = 0, bottom = 0 }: Props) {
  const matrix = useMemo(() => matrixOf(presentation, around, capped), [presentation, around, capped]);
  const count = matrix.columns.length;
  const inside = useInsideCard();
  const framed = !pinFooter && !inside && !frameless;
  const width = count === 1 ? view.width - 2 * PAD - (framed ? 2 * EDGE : 0) : Math.round(view.width * SHARE);
  const step = width + GAP;
  const xOf = (i: number) => PAD + (count - 1 - i) * step;
  const shiftOf = (i: number) => view.width / 2 - (xOf(i) + width / 2);
  const start = matrix.columns.indexOf('ayah');
  const [column, setColumn] = useState(start);
  useOnChange([column], () => { if (column !== start) onColumn?.(); });
  const shift = useSharedValue(shiftOf(start));
  const base = useSharedValue(shiftOf(start));
  const at = useSharedValue(start);
  const mode = useSharedValue<'column' | 'swipe' | 'none'>('none');
  const from = useSharedValue(0);
  const shifts = matrix.columns.map((_, i) => shiftOf(i));
  useOnChange([view.width], () => {
    base.set(shifts[at.get()]);
    shift.set(shifts[at.get()]);
  });

  const goTo = (i: number) => {
    at.set(i);
    base.set(shifts[i]);
    shift.set(withTiming(shifts[i], { duration: 250 }));
    setColumn(i);
  };

  const slides = count > 1 || !inPager;
  const [toLeft, toRight] = [!inPager || column > 0, !inPager || column < count - 1];
  const Scroll = inPager ? PlainScroll : ScrollView;
  const pan = Gesture.Pan()
    .enabled(slides)
    .hitSlop(BACK_EDGE_SLOP)
    .activeOffsetX([toLeft ? -START : -NEVER, toRight ? START : NEVER])
    .failOffsetX([toLeft ? -NEVER : -START, toRight ? NEVER : START])
    .failOffsetY([-12, 12])
    .onStart(event => {
      const forward = event.translationX > 0;
      const opens = forward ? at.get() < count - 1 : at.get() > 0;
      mode.set(opens ? 'column' : lane ? 'swipe' : 'none');
      cancelAnimation(shift);
      if (mode.get() === 'swipe' && lane) {
        cancelAnimation(lane.offset);
        from.set(Math.round(lane.offset.get() / lane.width));
      }
      scheduleOnRN(onMove);
    })
    .onUpdate(event => {
      if (mode.get() === 'column') shift.set(base.get() + event.translationX);
      else if (mode.get() === 'swipe' && lane) {
        const forward = event.translationX > 0;
        const open = forward ? from.get() + 1 < lane.count : from.get() > 0;
        lane.offset.set(from.get() * lane.width + (open ? event.translationX : event.translationX / 4));
      }
    })
    .onEnd(event => {
      scheduleOnRN(onMove);
      if (mode.get() === 'column') {
        const far = Math.abs(event.translationX) > view.width * SWIPE || Math.abs(event.velocityX) > FLICK;
        const next = far ? Math.min(count - 1, Math.max(0, at.get() + (event.translationX > 0 ? 1 : -1))) : at.get();
        at.set(next);
        base.set(shifts[next]);
        shift.set(withTiming(shifts[next], { duration: 250 }));
        scheduleOnRN(setColumn, next);
      } else if (mode.get() === 'swipe' && lane) {
        lane.settle(from.get(), event.translationX, event.velocityX);
      }
      mode.set('none');
    });

  const lanes = useAnimatedStyle(() => ({ transform: [{ translateX: shift.get() }] }));
  const keysOf = (cell: MatrixCell) => cell?.ayat.map(ayah => ayah.key) ?? [];
  const [lit, setLit] = useState<string | null>(null);
  useAdjustOn([presentation], () => setLit(null));
  const light: Light = { lit, onWord: link => setLit(current => (current === link ? null : link)) };
  const fit = useFitReport(onFit);
  const [tall, setTall] = useState({ frame: 0, content: 0 });
  const sized = {
    onLayout: (event: LayoutChangeEvent) => { fit.onLayout?.(event); const frame = event.nativeEvent.layout.height; setTall(old => (old.frame === frame ? old : { ...old, frame })); },
    onContentSizeChange: (width: number, content: number) => { fit.onContentSizeChange?.(width, content); setTall(old => (old.content === content ? old : { ...old, content })); },
  };
  const hold = useTabSwipeHold(slides);

  if (alongside) pan.simultaneousWithExternalGesture(alongside);
  return (
    <GestureDetector gesture={hold ? Gesture.Simultaneous(pan, hold) : pan}>
      <View collapsable={false} style={{ width: view.width, height: view.height, overflow: 'hidden', direction: 'ltr' }}>
        <View style={pinFooter && !inside ? { flex: 1, backgroundColor: palette.card, borderWidth: 1, borderColor: frameless ? palette.card : palette.rule, overflow: 'hidden', ...CARD } : { flex: 1 }}>
        <View style={{ flex: 1 }}>
        <Scroll {...sized} scrollEnabled={scrolls} nestedScrollEnabled={scrolls} onScroll={onScroll} scrollEventThrottle={16} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: inPager && scrolls ? 1 : undefined, paddingTop: (framed ? 12 : 0) + top, paddingBottom: (framed ? 12 : 0) + bottom }} showsVerticalScrollIndicator={false}>
          {head}
          <Animated.View collapsable={false} style={[{ width: count * step - GAP + 2 * PAD, paddingHorizontal: PAD }, framed && { overflow: 'hidden',  backgroundColor: palette.card, borderWidth: 1, borderColor: palette.rule, ...CARD }, lanes]}>
            {matrix.rows.map((row, r) => (
              <View key={r} style={{ flexDirection: 'row-reverse', gap: GAP, alignItems: 'stretch' }}>
                {matrix.columns.map((name, i) => (
                  <Cell key={name} stacked reach={{ right: i === 0 ? PAD : GAP / 2, left: i === count - 1 ? PAD : GAP / 2 }} cell={row[name]} at={name} palette={palette} width={width} current={i === column} light={light} note={note} badge={badge}
                    read={reading && growth ? { row: r, now: growth.now } : undefined}
                    onPress={() => (i === column ? onTap(keysOf(row[name])) : goTo(i))} />
                ))}
              </View>
            ))}
            {below && <>
              <View style={{ height: 1, backgroundColor: palette.rule }} />
              <View style={{ flexDirection: 'row-reverse', gap: GAP }}>
                {matrix.columns.map(name => <View key={name} style={{ width }}>{name === 'ayah' ? below : null}</View>)}
              </View>
            </>}
          </Animated.View>
          {!pinFooter && footer}
          {!pinFooter && after}
        </Scroll>
        {capped && tall.content > tall.frame + 1 && <FadeEdge height={CARD_FADE} palette={palette} />}
        </View>
        {pinFooter && !inside && strip && <View style={{ direction: 'rtl' }}>{strip}</View>}
        </View>
        {pinFooter && footer}
      </View>
    </GestureDetector>
  );
}
