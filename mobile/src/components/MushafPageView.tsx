import { mushafBand } from '@shared/quran/quranText/bands';
import { keptSign } from '@shared/quran/quranText/ayahWords';
import { memo, useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Ellipse } from 'react-native-svg';
import { Pressable, useWindowDimensions, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { readGestures } from '@shared/readerGestures';
import { MIN_TAP } from '@/ui/tapSize';
import { Tap } from '@/ui/Tap';
import { hizbAt, type IndexTab } from '@/lib/readerIndex';
import { Text } from '@/ui/Text';
import { wordPlaces, type MushafPage, type WordGroup } from '@shared/quran/readerPage';
import { hizbLabel, isSajda, juzName } from '@shared/quran/mushafMarks';
import { num } from '@shared/quran/arabicNumber';
import { heldLines, inAyahRun, wordAtPoint, type HeldLines } from '@shared/quran/selection';
import { useWordViews, type WordBox } from '@/lib/hooks/useWordViews';
import type { PageModel, reciteView } from '@shared/quran/recitePage';
import { Mistyped, tint, Veil, WriteBox } from './quran/text/WriteBoxes';
import { QURAN_FONT, tajweedBands, type Palette } from '@/lib/theme';
import { breakLines, FLOW_LINE, flowSize } from '@/lib/pageZoom';
import { WORD_GAP } from '@shared/quran/quranText/flow';
import { QuranLine } from './quran/text/QuranLines';
import TajweedLetters from './quran/text/TajweedLetters';
import { mushafLook, tajweedColours } from '@/lib/settings';
import { PrintedBadge, PrintedFrame, PrintedTitle } from './PrintedOrnament';
import MushafBands from './MushafBands';
import { wordBoxes } from '@/lib/wordBoxes';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { forgotWord, wordMarkKey } from '@shared/ayahMarks';
import { RevealVeil } from '@/ui/Reveal';

const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const BASE = 40;
const GAP = WORD_GAP;
const SQUEEZE = 0.9;
const STRETCH = 1.15;
const SLICE_LINE = 1.9;
const TEXT_HEIGHT = 0.55;

const naturals = new Map<string, Record<number, number[]>>();
const lineWidth = (groups: number[] | undefined) => (groups ? groups.reduce((sum, w) => sum + w, 0) + Math.max(0, groups.length - 1) * GAP * BASE : 0);

export type Touch = 'tap' | 'long';
export type Recite = ReturnType<typeof reciteView>;

type Props = {
  page: number;
  data: MushafPage;
  model: PageModel;
  palette: Palette;
  width: number;
  height: number;
  top?: number;
  names: Record<number, string>;
  mark?: string | null;
  markThrough?: string | null;
  playing?: string | null;
  markWords?: { from: number; to: number } | null;
  recite?: Recite | null;
  forgot: Readonly<Record<string, unknown>>;
  saved: ReadonlySet<string>;
  savedWords?: ReadonlySet<string>;
  onBookmark?: (key: string, x: number, y: number) => void;
  onIndex?: (tab: IndexTab, page: number) => void;
  onTouch: (touch: Touch, key: string | null, x: number, y: number, word?: number, lines?: HeldLines) => void;
  onSelect?: (key: string, anchor: number, now: number, x: number, y: number, done: boolean, lines?: HeldLines) => void;
  write?: Write | null;
  checked?: Checked | null;
  misread?: ReadonlySet<string>;
  zoom?: number;
  wide?: boolean;
  onHeight?: (page: number, height: number) => void;
  onDrawn?: (page: number) => void;
  focus?: string | null;
  onFocus?: (y: number, height: number) => void;
  slice?: { from: number; to: number };
  anonymous?: boolean;
};


export type Write = { key: string; targets: number[]; typed: Record<number, string>; current: number | null; onBox: (word: number) => void;
  onActive?: (y: number, height: number) => void };
export type Checked = { key: string; right: number[]; wrong: number[]; typed: Record<number, string> };

const HOLD_MS = 500;
const HOLD = { top: 4000, bottom: 4000, left: 4000, right: 4000 };

function Word({ press, onLayout, hold, over, children, tail }: { tail?: React.ReactNode; press?: object; onLayout?: (event: LayoutChangeEvent) => void; hold?: (view: ComponentRef<typeof View> | null) => void; over?: React.ReactNode; children: React.ReactNode }) {
  return <View onLayout={onLayout} style={{ flexDirection: 'row', alignItems: 'center' }}>{press ? <Pressable ref={hold} {...press}>{children}</Pressable> : children}{tail}{over}</View>;
}

const veilLook = (look: string, text: string, size: number, palette: Palette) => (look.startsWith('box:')
  ? <WriteBox text={text} size={size} palette={palette} typed={look.slice(4)} active={false} onPress={() => {}} />
  : <Veil text={text} size={size} palette={palette} faint={look === 'faint'} next={look === 'next'} />);

type Body = { width: number; height: number; of?: string };

const smallOf = (width: number) => Math.max(11, width * 0.026);
const PAGE_MARGIN = 0.02;
const NUMBER_GAP = 0.013;
const RULES = 4;
const HEADER_ABOVE = 0.01;
const HEADER_BELOW = 0.02;
const headerOf = (width: number) => Math.ceil(Math.max(20, smallOf(width) * 1.6)) + 4;
const footerOf = (width: number) => Math.ceil(smallOf(width) * 1.25) + 4;
export const blankOf = (width: number) => headerOf(width) + footerOf(width) + width * (HEADER_BELOW + PAGE_MARGIN);
const bodyOf = (width: number, height: number): Body => ({
  width: width * (1 - 0.04 - 0.025) - 8,
  height: height - width * (0.03 + 0.02 + 0.015) - headerOf(width) - footerOf(width) - 8,
});
const NO_WORDS: ReadonlySet<string> = new Set();

const groupText = (word: string, marks: number[]) => `${word}${marks.map(end => `${word ? ' ' : ''}${num(end)}`).join('')}`;

const NUMBER_RING = 0.5;
const OVAL_TITLE = 2.6;
const WIDE_OVAL_TITLE = 1.75;
const WIDE_PRINTED_TITLE = 1.25;
const WIDE_OVAL_ROOM = 1.4;

export const isOpening = (page: number) => page <= 2;

function SurahNumber({ surah, ring, palette, ground }: { surah: number; ring: number; palette: Palette; ground?: string }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none"
      style={{ position: 'absolute', right: ring * 0.3, width: ring, height: ring, borderRadius: ring / 2, borderWidth: 1, borderColor: palette.muted, backgroundColor: ground, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: palette.muted, fontSize: ring * 0.42, lineHeight: ring * 0.9 }}>{num(surah)}</Text>
    </View>
  );
}

function MeasuredPage({ measureKey, page, data, model, palette, width, height, top, names, mark, markThrough = null, playing = null, markWords = null, recite, forgot, saved, savedWords = NO_WORDS, onBookmark, onIndex, onTouch, onSelect, write, checked, misread = NO_WORDS, zoom = 1, wide = false, onHeight, onDrawn, focus, onFocus, slice, anonymous = false }: Props & { measureKey: string }) {
  const flowing = zoom > 1;
  const printed = mushafLook.use()[0] === 'printed' && !slice;
  const rule = printed ? 'transparent' : palette.rule;
  // see R0058
  const [bodies, setBodies] = useState<{ page?: Body; flow?: Body }>({});
  const estimate = slice ? { width, height, of: `${width}x${height}` } : bodyOf(width, anonymous ? height + blankOf(width) : height);
  const fresh = (one?: Body) => (one && one.of === `${width}x${height}` && (!estimate || Math.abs(one.width - estimate.width) < 2) ? one : undefined);
  const laid = (flowing ? fresh(bodies.flow) ?? fresh(bodies.page) : fresh(bodies.page)) ?? estimate ?? bodies.page ?? null;
  const body = useMemo(() => (laid && slice ? { width: laid.width, height } : laid), [laid, slice, height]);
  const [measured, setMeasured] = useState(() => naturals.get(measureKey));
  const lineAt = useMemo(() => data.items.flatMap((item, at) => ('line' in item ? [at] : [])), [data]);
  const pending = useMemo<{ widths: Record<number, number[]>; count: number }>(() => ({ widths: {}, count: 0 }), []);
  const groupCount = useMemo(() => lineAt.reduce((sum, at) => sum + (model.lines[at]?.length ?? 0), 0), [lineAt, model]);
  const measure = useCallback((at: number, i: number) => (event: LayoutChangeEvent) => {
    const row = (pending.widths[at] ??= []);
    if (row[i] === undefined) pending.count += 1;
    row[i] = event.nativeEvent.layout.width;
    if (pending.count === groupCount) {
      naturals.set(measureKey, { ...pending.widths });
      setMeasured(naturals.get(measureKey));
    }
  }, [measureKey, pending, groupCount]);

  useOnChange([measured, onDrawn, page], () => { if (measured) onDrawn?.(page); });

  const itemCount = data.items.length;
  const ovalTitle = !wide ? OVAL_TITLE : printed ? WIDE_PRINTED_TITLE : WIDE_OVAL_TITLE;
  const oneLine = body ? body.height / (wide && isOpening(page) ? itemCount - 1 + ovalTitle + WIDE_OVAL_ROOM : 15) : 0;
  const rowHeight = body ? (slice ? oneLine : body.height / itemCount) : 0;
  const pageLine = body && lineAt.length ? (body.height - oneLine * (itemCount - lineAt.length)) / lineAt.length : rowHeight;
  const opening = isOpening(page);
  const oval = useMemo(() => {
    if (!opening || !body || flowing || slice) return null;
    const count = itemCount - 1;
    const top = (body.height - oneLine * (count + ovalTitle)) / 2 + oneLine * ovalTitle;
    const centre = top + (count * oneLine) / 2;
    const ry = (count / 2 + 0.7) * oneLine;
    const rx = body.width / 2 - 2;
    const textRy = ry - 0.3 * oneLine;
    const textRx = rx - 0.05 * body.width;
    const chords: Record<number, number> = {};
    lineAt.forEach(at => {
      const y = top + (at - 1 + 0.5) * oneLine - centre;
      chords[at] = 2 * textRx * Math.sqrt(Math.max(0, 1 - (y / textRy) ** 2));
    });
    return { top, centre, rx, ry, chords };
  }, [opening, body, itemCount, oneLine, lineAt, flowing, slice, ovalTitle]);
  const size = useMemo(() => {
    if (!body || !measured) return 0;
    if (flowing) return flowSize(body.width, zoom);
    if (oval) return Math.max(1, Math.min(oneLine * TEXT_HEIGHT, ...lineAt.map(at => (BASE * oval.chords[at]) / (lineWidth(measured[at]) || 1))));
    const widths = lineAt.map(at => lineWidth(measured[at]) || 1);
    const widest = Math.max(1, ...widths);
    const typical = [...widths].sort((a, b) => a - b)[Math.floor(widths.length * 0.6)] ?? 1;
    return Math.max(1, Math.min((BASE * body.width) / typical, (BASE * body.width) / (widest * SQUEEZE), rowHeight * (slice ? 0.72 : TEXT_HEIGHT)));
  }, [body, measured, lineAt, page, rowHeight, oval, oneLine, flowing, zoom, slice]); // eslint-disable-line react-hooks/exhaustive-deps
  const block = useMemo(() => {
    if (!body || !measured || !size || flowing || oval || slice) return body?.width ?? 0;
    const widths = lineAt.map(at => lineWidth(measured[at]) || 1);
    const typical = [...widths].sort((a, b) => a - b)[Math.floor(widths.length * 0.6)] ?? 1;
    return Math.min(body.width, (size * Math.max(typical, Math.max(1, ...widths) * SQUEEZE)) / BASE);
  }, [body, measured, size, flowing, oval, slice, lineAt]);
  const inBlock = block < (body?.width ?? 0) - 0.5 ? { width: block, alignSelf: 'center' as const } : null;
  const sliceLine = rowHeight * 0.72 * SLICE_LINE;
  const lineHeight = slice ? sliceLine : pageLine;
  const above = oval ? oval.top - oneLine * ovalTitle : 0;
  const titleLine = flowing ? size * FLOW_LINE : slice ? sliceLine : oneLine;
  const sliceHeight = slice ? data.items.slice(slice.from, slice.to + 1).reduce((sum, item) => sum + ('line' in item ? lineHeight : titleLine), 0) : 0;

  type Row = { id: string; item: number } | { id: string; groups: WordGroup[]; natural: number; index?: number; last?: boolean; single?: boolean };
  const rows = useMemo<Row[]>(() => {
    if (!measured) return [];
    if (!flowing) return data.items.flatMap((item, index) => (slice && (index < slice.from || index > slice.to) ? [] : ['line' in item
      ? { id: `${index}`, groups: model.lines[index] ?? [], natural: lineWidth(measured[index]), index }
      : { id: `${index}`, item: index }]));
    if (!body || !size) return [];
    const out: Row[] = [];
    let run: { group: WordGroup; width: number }[] = [];
    const flush = () => {
      const starts = breakLines(run.map(cell => (cell.width * size) / BASE), body.width, GAP * size);
      starts.forEach((start, n) => {
        const part = run.slice(start, starts[n + 1] ?? run.length);
        out.push({ id: `f${zoom}-${out.length}`, groups: part.map(cell => cell.group), natural: lineWidth(part.map(cell => cell.width)), last: n === starts.length - 1, single: part.length === 1 });
      });
      run = [];
    };
    data.items.forEach((item, index) => {
      if ('line' in item) {
        (model.lines[index] ?? []).forEach((group, i) => run.push({ group, width: measured[index]?.[i] ?? 0 }));
        return;
      }
      flush();
      out.push({ id: `i${index}`, item: index });
    });
    flush();
    return out;
  }, [measured, flowing, data, model, body, size, zoom, slice]);

  const focused = { taken: false };
  const focusRow = useRef<ComponentRef<typeof View>>(null);
  const findFocus = useCallback(() => {
    focusRow.current?.measureInWindow((_x: number, y: number, _w: number, h: number) => onFocus?.(y, h));
  }, [onFocus]);
  useOnChange([focus, findFocus, rows], () => {
    if (focus) findFocus();
  });

  const first = data.items[0];
  const current = first && 'surah' in first ? first.surah : top;
  const titled = recite?.titled;
  const hidden = recite?.hidden;
  const next = recite?.upcoming;
  const surahHidden = (surah: number) => !!titled?.has(surah) && !!hidden?.(`${surah}:1`, 0);
  const basmalaHidden = (surah: number) => titled?.get(surah) === 2 && !!hidden?.(`${surah}:1`, 1);
  const firstHidden = (surah: number) => surahHidden(surah) || basmalaHidden(surah);
  const badges = data.items.flatMap(item => [...('quarter' in item && item.quarter ? [hizbLabel(item.quarter)] : []), ...('line' in item && isSajda(item.line) ? ['سجدة'] : [])]);
  const veiled = { color: 'transparent', backgroundColor: tint(palette.muted, 0.1), borderRadius: 4 } as const;
  const upcoming = { backgroundColor: palette.paper } as const;
  const small = smallOf(width);
  const { hold: holdWord, boxesOf, linesOf } = useWordViews();
  const dragging = useRef<{ key: string; anchor: number; now: number; boxes: (WordBox | null)[] } | null>(null);
  const [selecting, setSelecting] = useState<string | null>(null);
  const startDrag = (key: string, anchor: number) => {
    setSelecting(key);
    const session = { key, anchor, now: anchor, boxes: [] as (WordBox | null)[] };
    dragging.current = session;
    boxesOf(key, session.boxes);
  };
  const [holding, setHolding] = useState<string | null>(null);
  const down = useRef<{ x: number; y: number } | null>(null);
  const progress = useSharedValue(0);
  const press = (key: string | null, word?: number) => ({
    onPressIn: (event: GestureResponderEvent) => {
      if (!key || !onBookmark || recite || readGestures().read.long === 'none') return;
      down.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
      progress.set(0);
      progress.set(withTiming(1, { duration: HOLD_MS, easing: Easing.linear }));
      setHolding(key);
    },
    onPress: (event: GestureResponderEvent) => onTouch('tap', key, event.nativeEvent.pageX, event.nativeEvent.pageY, word),
    onLongPress: (event: GestureResponderEvent) => {
      down.current = null;
      setHolding(null);
      if (key && word !== undefined && onSelect) startDrag(key, word);
      const { pageX, pageY } = event.nativeEvent;
      if (key && word !== undefined) void linesOf(key).then(lines => onTouch('long', key, pageX, pageY, word, lines));
      else onTouch('long', key, pageX, pageY, word);
    },
    onPressMove: (event: GestureResponderEvent) => {
      if (down.current && Math.hypot(event.nativeEvent.pageX - down.current.x, event.nativeEvent.pageY - down.current.y) > 10) {
        down.current = null;
        setHolding(null);
      }
      const session = dragging.current;
      if (!session) return;
      const now = wordAtPoint(Array.from(session.boxes, box => box ?? null), event.nativeEvent.pageX, event.nativeEvent.pageY);
      if (now === null || now === session.now) return;
      session.now = now;
      onSelect?.(session.key, session.anchor, now, event.nativeEvent.pageX, event.nativeEvent.pageY, false);
    },
    onPressOut: (event: GestureResponderEvent) => {
      down.current = null;
      setHolding(null);
      const session = dragging.current;
      if (!session) return;
      dragging.current = null;
      setSelecting(null);
      onSelect?.(session.key, session.anchor, session.now, event.nativeEvent.pageX, event.nativeEvent.pageY, true, heldLines(session.boxes, 0, Infinity));
    },
    delayLongPress: HOLD_MS,
    ...(key && selecting === key ? { pressRetentionOffset: HOLD } : {}),
  });

  const [boxes] = useState(wordBoxes);
  const [tajweed] = tajweedColours.use();
  const banded = tajweed ? tajweedBands(palette) : palette;
  const places = useMemo(() => wordPlaces(model.lines), [model]);
  const place = (line: string, at: number) => (event: LayoutChangeEvent) => {
    const { x, y, width: w, height: h } = event.nativeEvent.layout;
    boxes.place(line, at, { x, y, w, h });
  };

  let covered = 0;
  const counts: Record<string, number> = {};
  titled?.forEach((steps, surah) => { counts[`${surah}:1`] = steps - 1; });
  const indexLink = (tab: IndexTab, label: string, content: React.ReactNode, stretch = false) =>
    onIndex ? <Tap accessibilityRole="button" accessibilityLabel={label} onPress={() => onIndex(tab, page)}
      style={{ minHeight: MIN_TAP, minWidth: MIN_TAP, justifyContent: 'center', alignSelf: 'center', ...(stretch ? { flex: 1 } : {}) }}>{content}</Tap> : content;
  const headHeight = headerOf(width) + width * HEADER_BELOW;
  const hizb = onIndex && !slice && !anonymous ? `الحزب ${num(hizbAt(page))}` : '';
  let surahHere = top;

  return (
    // see R0058
    <View key={flowing ? 'flow' : 'page'} onLayout={onHeight ? event => onHeight(page, event.nativeEvent.layout.height) : undefined}
      style={slice ? { width } : { width, ...(flowing ? { minHeight: height } : { height }), backgroundColor: palette.card, paddingTop: width * HEADER_ABOVE, paddingHorizontal: width * 0.02 }}>
      {!slice && !anonymous && <View style={{ height: Math.max(headHeight, MIN_TAP), marginBottom: Math.min(0, headHeight - MIN_TAP), zIndex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: width * 0.05, paddingBottom: onIndex ? 0 : 4 + width * HEADER_BELOW, gap: 6 }}>
        {indexLink('juz', `فهرس الأجزاء، الجزء ${num(data.juz)}`, <Text numberOfLines={1} adjustsFontSizeToFit style={{ textAlign: 'right', color: palette.muted, fontSize: small }}>{`الجزء ${juzName(data.juz)}`}</Text>, true)}
        {indexLink('hizb', `فهرس الأحزاب، ${badges.find(label => label.includes('الحزب')) ?? hizb}`,
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          {hizb && !badges.some(label => label.includes('الحزب')) && <Text style={{ color: palette.muted, fontSize: small }}>{hizb}</Text>}
          {badges.filter(label => label !== 'سجدة').map(label => (printed
            ? <PrintedBadge key={label} label={label} palette={palette} />
            : <Text key={label} style={{ borderWidth: 1, borderColor: label === 'سجدة' ? palette.accent : palette.rule, color: label === 'سجدة' ? palette.ink : palette.muted, borderRadius: 10, paddingHorizontal: 7, fontSize: 11, lineHeight: 18 }}>{label}</Text>))}
        </View>)}
        {badges.includes('سجدة') && (printed ? <PrintedBadge label="سجدة" palette={palette} /> : <Text style={{ color: palette.ink, fontSize: 11 }}>سجدة</Text>)}
        {indexLink('surah', `فهرس السور، ${current ? names[current] : ''}`, <Text numberOfLines={1} adjustsFontSizeToFit style={[{ textAlign: 'left', color: palette.muted, fontSize: small }, current && surahHidden(current) ? veiled : null]}>{current && names[current] ? names[current] : ''}</Text>, true)}
      </View>}
      <View style={slice ? undefined : { ...(flowing ? { flexGrow: 1 } : { flex: 1 }), borderWidth: 1, borderColor: rule }}>
        {printed && <PrintedFrame out={1 + width * PAGE_MARGIN} room={width * PAGE_MARGIN + RULES} palette={palette} />}
        <View style={slice ? undefined : { ...(flowing ? { flexGrow: 1 } : { flex: 1 }), margin: 2, borderWidth: 1, borderColor: rule, paddingHorizontal: width * 0.0125, paddingTop: width * 0.015 }}>
          <Pressable accessible={false} {...press(null)} style={slice ? { height: sliceHeight, overflow: 'hidden' } : flowing ? { flexGrow: 1 } : { flex: 1, overflow: 'hidden' }} onLayout={event => { const { width: w, height: h } = event.nativeEvent.layout; setBodies(prev => ({ ...prev, [flowing ? 'flow' : 'page']: { width: w, height: h, of: `${width}x${height}` } })); }}>
            {!measured && (
              <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, width: 10000, opacity: 0 }}>
                {lineAt.map(at => {
                  const item = data.items[at];
                  return 'line' in item && (
                    <View key={at} style={{ flexDirection: 'row', alignSelf: 'flex-start', gap: GAP * BASE }}>
                      {(model.lines[at] ?? []).map((group, i) => <Text key={i} onLayout={measure(at, i)} style={{ fontFamily: QURAN_FONT, fontSize: BASE }}>{groupText(group.word, group.marks)}</Text>)}
                    </View>
                  );
                })}
              </View>
            )}
            {oval && !printed && (
              <Svg pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0 }} width={body!.width} height={body!.height}>
                <Ellipse cx={body!.width / 2} cy={oval.centre} rx={oval.rx} ry={oval.ry} stroke={palette.rule} strokeWidth={1} fill="none" />
                <Ellipse cx={body!.width / 2} cy={oval.centre} rx={oval.rx - 3} ry={oval.ry - 3} stroke={palette.rule} strokeWidth={1} fill="none" />
              </Svg>
            )}
            {oval && !printed && <View style={{ height: above }} />}
            {size > 0 && rows.map(row => {
              if ('item' in row) {
                const item = data.items[row.item];
                if ('surah' in item) {
                  surahHere = item.surah;
                  const veil = surahHidden(item.surah);
                  return (
                    <View key={row.id} style={[{ height: titleLine * (oval ? ovalTitle : 1) + (printed ? above : 0), justifyContent: oval ? 'flex-start' : 'center' }, inBlock]}>
                      <View style={{ height: titleLine * 0.94, borderWidth: 1, borderColor: rule, padding: 2 }}>
                        {printed && <PrintedTitle out={1} width={block} height={titleLine * 0.94} ring={titleLine * NUMBER_RING} palette={palette} />}
                        <View style={{ flex: 1, borderWidth: 1, borderColor: rule, alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={[{ fontFamily: QURAN_FONT, fontSize: Math.min(size * 0.8, titleLine * 0.46), color: palette.ink }, veil ? veiled : null, veil && next === `${item.surah}:1` ? upcoming : null]}>{names[item.surah]}</Text>
                          {names[item.surah] ? <SurahNumber surah={item.surah} ring={titleLine * NUMBER_RING} palette={palette} ground={printed ? palette.card : undefined} /> : null}
                        </View>
                      </View>
                    </View>
                  );
                }
                const surah = surahHere;
                const veil = surah !== undefined && basmalaHidden(surah);
                return (
                  <View key={row.id} style={{ height: titleLine, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={[{ fontFamily: QURAN_FONT, fontSize: Math.min(size, titleLine * 0.58), color: palette.ink }, veil ? veiled : null, veil && surah !== undefined && !surahHidden(surah) && next === `${surah}:1` ? upcoming : null]}>{BASMALA}</Text>
                  </View>
                );
              }
              const drawn = (row.natural * size) / BASE;
              const width = oval && row.index !== undefined ? oval.chords[row.index] : block;
              const centred = flowing ? !!row.last && !row.single : drawn < width * (oval ? 1 / STRETCH : 0.7);
              const scale = flowing ? Math.min(1, width / drawn) : centred ? 1 : Math.min(STRETCH, Math.max(oval ? 0 : SQUEEZE, width / drawn));
              const cells = row.groups.map(group => {
                const key = `${group.surah}:${group.ayah}`;
                const word = group.word ? (counts[key] = (counts[key] ?? -1) + 1) : 0;
                const wordHidden = !!hidden?.(key, word);
                const at = places.get(group);
                const rel = word - (group.ayah === 1 && group.surah !== undefined ? titled?.get(group.surah) ?? 0 : 0);
                const lit = mark === key && !!markWords && at !== undefined && at >= markWords.from && at <= markWords.to;
                const graded = checked?.key === key && (checked.right.includes(rel) || checked.wrong.includes(rel));
                const slipped = !wordHidden && at !== undefined && misread.has(wordMarkKey(key, at));
                const signBeforeHidden = group.word === '۞' && !!hidden?.(key, word + 1);
                const band = mushafBand({ hidden: wordHidden || signBeforeHidden, graded, ayah: playing === key ? 'playing' : inAyahRun(mark, markThrough, key) ? 'mark' : null, forgot: !slipped && forgotWord(forgot, key, at), saved: !slipped && (saved.has(key) || (at !== undefined && savedWords.has(wordMarkKey(key, at)))) });
                return { group, key, wordHidden, rel, at, band, slipped, word: band === 'mark' && lit };
              });
              const from = covered;
              if (holding) covered += cells.filter(cell => cell.key === holding && cell.group.word).length;
              const fill = holding && covered > from ? { key: holding, progress, from, to: covered, total: model.words[holding] } : undefined;
              const holdsFocus = !!focus && !focused.taken && cells.some(cell => cell.key === focus) && (focused.taken = true);
              return (
                <View key={row.id} ref={holdsFocus ? focusRow : undefined} onLayout={holdsFocus ? findFocus : undefined}
                  style={[{ height: flowing ? size * FLOW_LINE : oval ? oneLine : lineHeight, flexDirection: 'row', alignItems: 'center', justifyContent: (centred && !flowing) || oval || (flowing && opening) ? 'center' : 'flex-start' }, inBlock]}>
                  <QuranLine spread={!centred} width={width} scale={scale} gap={GAP * size} origin={oval ? 'center' : 'right'}>
                    {(fill || cells.some(cell => cell.band || cell.word)) && <MushafBands fill={fill} line={row.id} cells={cells} boxes={boxes} palette={banded} />}
                    {cells.map(({ group, key, wordHidden, rel, at: wordAt, band, slipped }, at) => {
                      const endHidden = (end: number) => !!hidden?.(`${group.surah}:${end}`, Number.MAX_SAFE_INTEGER);
                      const tone = (end: number) => (!band && !endHidden(end) && forgot[`${group.surah}:${end}`] ? palette.miss : palette.ink);
                      const writing = !!group.word && wordHidden && write?.key === key;
                      const graded = !wordHidden && checked?.key === key ? (checked.right.includes(rel) ? palette.green : checked.wrong.includes(rel) ? palette.amber : null) : null;
                      const mistyped = graded === palette.amber && group.word ? checked!.typed[rel] : '';
                      const boxed = writing && write.targets.includes(rel);
                      const veilNext = next === key && !(group.ayah === 1 && group.surah !== undefined && firstHidden(group.surah));
                      const kept = keptSign(group.word ?? '');
                      const look = boxed ? `box:${write.typed[rel] ?? ''}` : writing ? 'faint' : veilNext ? 'next' : 'plain';
                      return (
                        <Word key={group.word ? `${key}:${rel}` : `${row.id}:${at}`} press={wordHidden ? undefined : press(key, wordAt)} hold={wordHidden || wordAt === undefined ? undefined : holdWord(key, wordAt)} onLayout={place(row.id, at)}
                          tail={onBookmark && group.marks.map(end => {
                            const endKey = `${group.surah}:${end}`;
                            return <View key={end}>
                              <Tap {...press(endKey)} accessibilityRole="button"
                                accessibilityLabel={`خيارات حفظ الآية ${num(end)} من السورة ${num(group.surah!)}`}
                                accessibilityState={{ selected: saved.has(endKey) }}
                                onPress={event => onBookmark(endKey, event.nativeEvent.pageX, event.nativeEvent.pageY)}>
                                <Text style={{ fontFamily: QURAN_FONT, fontSize: size, color: tone(end) }}>{group.word ? ' ' : ''}{num(end)}</Text>
                              </Tap>
                            </View>;
                          })}
                          over={recite && group.word ? <RevealVeil hidden={wordHidden} start={recite.start} look={look} under={palette.card} draw={was => veilLook(was, kept.word, size, palette)} /> : null}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {boxed
                          ? <WriteBox text={kept.word} size={size} palette={palette} typed={write.typed[rel] ?? ''} active={write.current === rel} onPress={() => write.onBox(rel)} onActive={write.onActive} />
                          : wordHidden && group.word ? <Veil text={kept.word} size={size} palette={palette} faint={writing} next={veilNext} /> : null}
                        {mistyped ? <Mistyped text={mistyped} size={size} palette={palette} /> : null}
                        <Text style={{ fontFamily: QURAN_FONT, fontSize: size, color: graded ?? (slipped && !band ? palette.misread : palette.ink) }}>
                          {wordHidden ? kept.sign : tajweed && wordAt !== undefined && !graded && !slipped ? <TajweedLetters text={group.word} place={{ key, word: wordAt }} palette={band ? banded : palette} /> : group.word}
                          {!onBookmark && group.marks.map(end => (
                            <Text key={end}>
                              {group.word ? ' ' : ''}
                              <Text style={{ color: tone(end) }}>{num(end)}</Text>
                            </Text>
                          ))}
                        </Text>
                        </View>
                        </Word>
                      );
                    })}
                  </QuranLine>
                </View>
              );
            })}
          </Pressable>
        </View>
      </View>
      {!slice && !anonymous && <View style={{ height: Math.max(MIN_TAP, footerOf(width)), justifyContent: 'flex-end', marginTop: Math.min(0, footerOf(width) - MIN_TAP) + width * (printed ? PAGE_MARGIN : NUMBER_GAP), marginBottom: width * (printed ? 0 : PAGE_MARGIN - NUMBER_GAP) }}>
        {indexLink('page', `فهرس الصفحات، صفحة ${num(page)}`, <Text style={{ marginTop: onIndex ? Math.max(0, MIN_TAP - footerOf(width)) : 0, textAlign: 'center', color: palette.muted, fontSize: small, lineHeight: small * 1.25 }}>{num(page)}</Text>)}
      </View>}
    </View>
  );
}

function MushafPageView(props: Props) {
  const { fontScale } = useWindowDimensions();
  const measureKey = `${props.page}/${fontScale}`;
  return <MeasuredPage key={measureKey} measureKey={measureKey} {...props} />;
}

export default memo(MushafPageView);
