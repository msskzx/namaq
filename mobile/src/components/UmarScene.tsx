import { useMemo, useState } from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { KUNYA_LABEL, MEETS, MEETS_AT, NARRATOR, NARRATOR_AT, NASAB_LABEL, nasab, PAGE_STARTS, phraseAt, RECORDING_START, ROOTS, spokenAt, TITLE, UMAR_KEY, UMAR_NAME, UMAR_PAGES, UMAR_REFS } from '@shared/scenes/umar';
import { umarHadithPhrases, umarHadithWords, type HadithWord } from '@shared/scenes/umarText';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card from '@/ui/Card';
import Preserved from '@/ui/Preserved';
import { StandardButton } from '@/ui/IconButton';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { goTo } from '@/lib/ways';
import { dark, ForcePalette, UI_FONT, UMAR_ART, type Palette } from '@/lib/theme';

export const openUmar = () => router.push({ pathname: '/scene', params: { id: UMAR_KEY } });

const NAMES = nasab();
const HADITH = umarHadithWords();
const PHRASES = umarHadithPhrases(HADITH);
const LAST_NAME = NAMES.length - 1;
const ROOTS_ROW = NAMES.findIndex(name => name.text === ROOTS);
const MEETS_ROW = NAMES.findIndex(name => name.text === MEETS_AT);
const SETTLE_AT = NAMES.map((name, i) => (i < LAST_NAME ? NAMES[i + 1].at : name.at + 0.5));
const QURASHI_AT = spokenAt('القُرَشِيُّ');
const ADAWI_AT = spokenAt('العَدَوِيُّ');
const ABU_AT = spokenAt('أَبُو');
const HAFS_AT = spokenAt('حَفْصٍ');
const TITLE_AT = TITLE.map(word => spokenAt(word, PAGE_STARTS.companion));
const APP_START = NAMES[0].at + 0.52;
const END = UMAR_PAGES[UMAR_PAGES.length - 1].to;
const PAGE_FROM = UMAR_PAGES.map(page => page.from);
const PAGE_TO = UMAR_PAGES.map(page => page.to);
const SCROLL_PER_SECOND = 90;
const REVEAL = 0.5;
const MOVE = 0.45;
const RISE = 18;
const SHRUNK = 0.6;
const FAINT = 0.3;
const SMALL_LINE = 0.42;
const PUSH = 0.6;

type Frame = { W: number; H: number; top: number; bottom: number; side: number; spineX: number; colRight: number; colTop: number; colBottom: number; colMid: number;
  rowH: number; big: number; text: number; line: number; small: number; bigRight: number; areaL: number; areaR: number; mid: number; quick: boolean };
type Placed = { x: number; y: number; s: number; o: number; red: number };
type Box = { x: number; y: number; w: number; h: number };

const ease = (x: number) => { 'worklet'; const c = Math.max(0, Math.min(1, x)); return 1 - (1 - c) * (1 - c) * (1 - c); };
const after = (t: number, at: number, span: number, quick: boolean) => { 'worklet'; return quick ? (t >= at ? 1 : 0) : ease((t - at) / span); };
const mix = (a: number, b: number, k: number) => { 'worklet'; return a + (b - a) * k; };
const rowY = (f: Frame, i: number) => { 'worklet'; return f.colBottom - (i + 0.5) * f.rowH; };
const bigY = (f: Frame, i: number) => { 'worklet'; return Math.max(f.top + f.line, Math.min(f.bottom - f.line, rowY(f, i) - f.big * 1.15)); };
const shrunkX = (f: Frame, x: number, k: number) => { 'worklet'; return mix(x, f.spineX + SHRUNK * (x - f.spineX), k); };
const shrunkY = (f: Frame, y: number, k: number) => { 'worklet'; return mix(y, f.colMid + SHRUNK * (y - f.colMid), k); };
const pageOf = (t: number) => { 'worklet'; let at = 0; for (let i = 0; i < PAGE_FROM.length; i++) if (t >= PAGE_FROM[i]) at = i; return at; };

function frameOf(W: number, H: number, film: boolean, insetTop: number, insetBottom: number, quick: boolean): Frame {
  const top = film ? 92 : insetTop + 64;
  const bottom = film ? 556 : H - insetBottom - 24;
  const side = film ? 76 : 28;
  const spineX = W - side;
  const colTop = top + 34;
  const colBottom = bottom - 30;
  const rowH = (colBottom - colTop) / NAMES.length;
  const small = Math.min(17, rowH * 0.78);
  const big = film ? 34 : 38;
  const colRight = spineX - 10;
  const bigRight = colRight - small * 6.2 - 14;
  const areaR = spineX - (colRight - bigRight) * SHRUNK - 18;
  return { W, H, top, bottom, side, spineX, colRight, colTop, colBottom, colMid: (colTop + colBottom) / 2, rowH, big, text: film ? 15 : Math.min(19, Math.max(15, (H - top) / 44)), line: big * 1.75, small, bigRight,
    areaL: 20, areaR, mid: (top + bottom) / 2, quick };
}

function Word({ text, size, color, f, t, place, width, hidden }: { text: string; size: number; color: string; f: Frame; t: SharedValue<number>; place: (w: number, now: number) => Placed;
  width?: SharedValue<number>; hidden?: boolean }) {
  const own = useSharedValue(0);
  const seen = width ?? own;
  const line = size * 1.75;
  const style = useAnimatedStyle(() => {
    const p = place(seen.get(), t.get());
    return { opacity: p.o, transform: [{ translateX: p.x - f.W }, { translateY: p.y - line / 2 }, { scale: p.s }] };
  });
  const red = useAnimatedStyle(() => ({ opacity: place(seen.get(), t.get()).red }));
  const look = { fontFamily: UI_FONT, fontSize: size, lineHeight: line, textAlign: 'right' as const };
  return (
    <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden}
      style={[{ position: 'absolute', right: 0, top: 0, height: line, transformOrigin: 'right center' }, style]}>
      <View onLayout={(event: LayoutChangeEvent) => seen.set(event.nativeEvent.layout.width)}>
        <Text style={{ ...look, color }}>{text}</Text>
        <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', right: 0, top: 0 }, red]}>
          <Text style={{ ...look, color: UMAR_ART.red }}>{text}</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function Name({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const name = NAMES[index];
  return (
    <Word text={name.text} size={f.big} color={name.accent ? UMAR_ART.red : UMAR_ART.ink} f={f} t={t} place={(_, now) => {
      'worklet';
      const shown = after(now, name.at, REVEAL, f.quick);
      const settled = after(now, SETTLE_AT[index], MOVE, f.quick);
      const family = after(now, PAGE_STARTS.family, 0.6, f.quick);
      const lit = index === ROOTS_ROW ? after(now, ADAWI_AT - 0.35, 0.3, f.quick) : 0;
      const x = mix(f.bigRight, f.colRight, settled);
      const y = mix(bigY(f, index), rowY(f, index), settled) + (1 - shown) * RISE;
      return { x: shrunkX(f, x, family), y: shrunkY(f, y, family), s: mix(1, f.small / f.big, settled) * mix(1, SHRUNK, family),
        o: shown * mix(1, Math.max(FAINT, lit), family), red: lit };
    }} />
  );
}

function Son({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const name = NAMES[index];
  const son = name.son!;
  return (
    <Word text={son[0]} size={16} color={UMAR_ART.red} f={f} t={t} hidden place={(_, now) => {
      'worklet';
      const shown = after(now, son[1], 0.3, f.quick) * (1 - after(now, name.at + 0.1, 0.3, f.quick));
      return { x: f.bigRight, y: bigY(f, index) - f.big * 0.95 + (1 - shown) * RISE * 0.5, s: 1, o: f.quick ? 0 : shown, red: 0 };
    }} />
  );
}

function Fade({ t, f, from, to, style, children, hidden }: { t: SharedValue<number>; f: Frame; from: number; to?: number; style: object; children: React.ReactNode; hidden?: boolean }) {
  const animated = useAnimatedStyle(() => {
    const now = t.get();
    const shown = after(now, from, REVEAL, f.quick) * (to === undefined ? 1 : 1 - after(now, to, 0.4, f.quick));
    return { opacity: shown, transform: [{ translateY: (1 - after(now, from, REVEAL, f.quick)) * RISE }] };
  });
  return <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden} style={[{ position: 'absolute' }, style, animated]}>{children}</Animated.View>;
}

function Rise({ t, f, at, span = REVEAL, rise = RISE, children }: { t: SharedValue<number>; f: Frame; at: number; span?: number; rise?: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const p = after(t.get(), at, span, f.quick);
    return { opacity: p, transform: [{ translateY: (1 - p) * rise }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Meets({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const y = rowY(f, MEETS_ROW);
  const at = SETTLE_AT[MEETS_ROW];
  const reach = f.small * 2.6;
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const shown = after(now, at, REVEAL, f.quick) * (1 - after(now, PAGE_STARTS.family, 0.4, f.quick));
    return { opacity: shown, transform: [{ scaleX: after(now, at, 0.6, f.quick) }] };
  });
  return <>
    <Animated.View style={[{ position: 'absolute', top: y - 1, right: f.W - f.colRight + reach, width: 26, height: 2, backgroundColor: UMAR_ART.red, transformOrigin: 'right center' }, style]} />
    <Fade t={t} f={f} from={at} to={PAGE_STARTS.family} style={{ right: f.W - f.colRight + reach + 32, top: y - 17 }}>
      {MEETS.map(line => <Text key={line} style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 17, color: UMAR_ART.ink, textAlign: 'right' }}>{line}</Text>)}
    </Fade>
  </>;
}

function Mark({ f, t, kunyaW, umar }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number>; umar: SharedValue<Box> }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    let grown = 0;
    for (let i = 0; i < NAMES.length; i++) grown += after(now, SETTLE_AT[i], MOVE, f.quick);
    const family = after(now, PAGE_STARTS.family, 0.6, f.quick);
    const kunya = after(now, PAGE_STARTS.kunya, 0.6, f.quick);
    const travel = after(now, PAGE_STARTS.companion, 0.7, f.quick);
    const tall = grown * f.rowH;
    let x = f.spineX - 2, w = 2, h = tall * mix(1, SHRUNK, family);
    let y = shrunkY(f, f.colBottom - tall, family);
    const under = f.mid + f.big * 0.62;
    const kw = Math.max(40, kunyaW.get() * 0.7);
    const c = (f.areaL + f.areaR) / 2;
    const fold = Math.min(1, kunya * 2);
    const open = Math.max(0, kunya * 2 - 1);
    y = mix(y, under, kunya); h = mix(h, 2, fold); x = mix(x, c - kw / 2, kunya); w = mix(w, kw, open);
    const box = umar.get();
    if (box.w > 0) { x = mix(x, box.x, travel); y = mix(y, box.y + box.h - 1, travel); w = mix(w, box.w, travel); }
    return { left: x, top: y, width: w, height: h, opacity: tall > 0 ? 1 : 0 };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', backgroundColor: UMAR_ART.red }, style]} />;
}

function Family({ f, t, widths }: { f: Frame; t: SharedValue<number>; widths: { qurashi: SharedValue<number>; adawi: SharedValue<number> } }) {
  const c = (f.areaL + f.areaR) / 2;
  const gap = f.big * 0.3;
  const lineY = f.mid - f.big * 2.35;
  const lineRight = () => { 'worklet'; return c + (SMALL_LINE * (widths.qurashi.get() + gap + widths.adawi.get())) / 2; };
  return <>
    <Word text="القُرَشِيُّ" size={f.big} color={UMAR_ART.ink} f={f} width={widths.qurashi} t={t} place={(w, now) => {
      'worklet';
      const shown = after(now, QURASHI_AT, REVEAL, f.quick);
      const kunya = after(now, PAGE_STARTS.kunya, 0.6, f.quick);
      return { x: mix(c + w / 2, lineRight(), kunya), y: mix(f.mid - f.big * 0.95, lineY, kunya) + (1 - shown) * RISE, s: mix(1, SMALL_LINE, kunya), o: shown, red: 0 };
    }} />
    <Word text="العَدَوِيُّ" size={f.big} color={UMAR_ART.ink} f={f} width={widths.adawi} t={t} place={(w, now) => {
      'worklet';
      const out = after(now, ADAWI_AT, 0.6, f.quick);
      const kunya = after(now, PAGE_STARTS.kunya, 0.6, f.quick);
      const fromX = shrunkX(f, f.colRight, 1);
      const fromY = shrunkY(f, rowY(f, ROOTS_ROW), 1);
      const x = mix(mix(fromX, c + w / 2, out), lineRight() - SMALL_LINE * (widths.qurashi.get() + gap), kunya);
      const y = mix(mix(fromY, f.mid + f.big * 0.95, out), lineY, kunya);
      const s = mix(mix((SHRUNK * f.small) / f.big, 1, out), SMALL_LINE, kunya);
      return { x, y, s, o: f.quick ? (now >= ADAWI_AT ? 1 : 0) : Math.max(0, Math.min(1, (now - ADAWI_AT) * 8)), red: 1 - out };
    }} />
  </>;
}

function Kunya({ f, t, kunyaW }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number> }) {
  const words = [['أَبُو', ABU_AT], ['حَفْصٍ', HAFS_AT]] as const;
  return <>
    <Fade t={t} f={f} from={ABU_AT} style={{ left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.big * 1.45, alignItems: 'center' }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 15, lineHeight: 24, color: UMAR_ART.red }}>{KUNYA_LABEL}</Text>
    </Fade>
    <View pointerEvents="none" style={{ position: 'absolute', left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.line / 2, alignItems: 'center' }}>
      <View onLayout={(event: LayoutChangeEvent) => kunyaW.set(event.nativeEvent.layout.width)} style={{ direction: 'rtl', flexDirection: 'row', columnGap: f.big * 0.3 }}>
        {words.map(([word, at]) => (
          <Rise key={word} t={t} f={f} at={at}>
            <Text style={{ fontFamily: UI_FONT, fontSize: f.big, lineHeight: f.line, color: UMAR_ART.ink }}>{word}</Text>
          </Rise>
        ))}
      </View>
    </View>
  </>;
}

function Ref({ f, t, text, from, to }: { f: Frame; t: SharedValue<number>; text: string; from: number; to?: number }) {
  return (
    <Fade t={t} f={f} from={from} to={to} style={{ left: f.areaL, right: f.side, top: f.bottom - 18 }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 18, color: UMAR_ART.mute, textAlign: 'right' }}>{text}</Text>
    </Fade>
  );
}

function HadithPhraseWord({ word, phrases, t, f, onUmar }: { word: HadithWord; phrases: number; t: SharedValue<number>; f: Frame; onUmar?: (event: LayoutChangeEvent) => void }) {
  return (
    <View onLayout={onUmar}>
      <Rise t={t} f={f} at={phraseAt(word.phrase, phrases)} span={0.4} rise={RISE * 0.6}>
        <Preserved passage={word.words} quran={UMAR_ART.ink} selectable={false} style={{ fontFamily: UI_FONT, fontSize: f.text, lineHeight: f.text * 1.75, color: UMAR_ART.ink }} />
      </Rise>
    </View>
  );
}

function Companion({ f, t, umar, flow }: { f: Frame; t: SharedValue<number>; umar: SharedValue<Box>; flow: SharedValue<{ x: number; y: number }> }) {
  const words = HADITH;
  const phrases = PHRASES;
  const width = f.W - f.areaL - f.side;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: f.areaL, width, top: f.top, gap: 8 }}>
      <View style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: f.big * 0.25 }}>
        {TITLE.map((word, i) => (
          <Rise key={word} t={t} f={f} at={TITLE_AT[i]}>
            <Text style={{ fontFamily: UI_FONT, fontSize: f.big, lineHeight: f.line, color: UMAR_ART.ink }}>{word}</Text>
          </Rise>
        ))}
      </View>
      <Rise t={t} f={f} at={NARRATOR_AT} rise={0}>
        <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'center' }}>{NARRATOR}</Text>
      </Rise>
      <View onLayout={(event: LayoutChangeEvent) => flow.set({ x: event.nativeEvent.layout.x, y: event.nativeEvent.layout.y })}
        style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: f.text * 0.3 }}>
        {words.map((word, i) => (
          <HadithPhraseWord key={i} word={word} phrases={phrases} t={t} f={f} onUmar={word.umar ? event => {
            const { x, y, width: w, height: h } = event.nativeEvent.layout;
            umar.set({ x, y, w, h });
          } : undefined} />
        ))}
      </View>
    </View>
  );
}

function Stage({ f, t, page }: { f: Frame; t: SharedValue<number>; page: number }) {
  const kunyaW = useSharedValue(0);
  const umar = useSharedValue<Box>({ x: 0, y: 0, w: 0, h: 0 });
  const flow = useSharedValue({ x: 0, y: 0 });
  const qurashi = useSharedValue(0);
  const adawi = useSharedValue(0);
  const past = useAnimatedStyle(() => {
    const q = after(t.get(), PAGE_STARTS.companion, PUSH, f.quick);
    return { opacity: 1 - q, transform: [{ translateY: -q * f.H * 0.3 }] };
  });
  const next = useAnimatedStyle(() => {
    const q = after(t.get(), PAGE_STARTS.companion, PUSH, f.quick);
    return { opacity: q, transform: [{ translateY: (1 - q) * f.H * 0.3 }] };
  });
  const third = page === 3;
  const umarBox = useDerivedValue(() => {
    const box = umar.get();
    const q = after(t.get(), PAGE_STARTS.companion, PUSH, f.quick);
    const at = flow.get();
    return { ...box, x: f.areaL + at.x + box.x, y: f.top + at.y + box.y + (1 - q) * f.H * 0.3 };
  });
  return (
    <View style={{ width: f.W, height: f.H, backgroundColor: UMAR_ART.ground, overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, past]} aria-hidden={third} accessibilityElementsHidden={third}
        importantForAccessibility={third ? 'no-hide-descendants' : 'auto'}>
        <Fade t={t} f={f} from={0} to={PAGE_STARTS.family} style={{ right: f.side, top: f.top }}>
          <Text style={{ fontFamily: UI_FONT, fontSize: 15, lineHeight: 24, color: UMAR_ART.red, textAlign: 'right' }}>{NASAB_LABEL}</Text>
        </Fade>
        {NAMES.map((_, i) => (i ? <Son key={`son${i}`} index={i} f={f} t={t} /> : null))}
        {NAMES.map((_, i) => <Name key={i} index={i} f={f} t={t} />)}
        <Meets f={f} t={t} />
        <Family f={f} t={t} widths={{ qurashi, adawi }} />
        <Kunya f={f} t={t} kunyaW={kunyaW} />
        <Ref f={f} t={t} text={UMAR_REFS.nasab} from={0} to={PAGE_STARTS.kunya} />
        <Ref f={f} t={t} text={UMAR_REFS.kunya} from={PAGE_STARTS.kunya} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, next]} aria-hidden={!third} accessibilityElementsHidden={!third}
        importantForAccessibility={third ? 'auto' : 'no-hide-descendants'}>
        <Companion f={f} t={t} umar={umar} flow={flow} />
        <Ref f={f} t={t} text={UMAR_REFS.companion} from={PAGE_STARTS.companion} />
      </Animated.View>
      <Mark f={f} t={t} kunyaW={kunyaW} umar={umarBox} />
    </View>
  );
}

export default function UmarScene() {
  const { film } = useLocalSearchParams<{ film?: string }>();
  const filming = film === '1';
  const reduced = useReducedMotion();
  const reading = useScreenReader();
  const quick = reduced || reading;
  const insets = useSafeAreaInsets();
  const { width, height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const clock = useSharedValue(RECORDING_START);
  const [page, setPage] = useState(0);
  const began = useSharedValue(-1);
  useFrameCallback(frame => {
    if (began.get() < 0) began.set(frame.timestamp);
    clock.set(Math.min(END, RECORDING_START + (frame.timestamp - began.get()) / 1000));
  }, filming);
  const f = useMemo(() => frameOf(width, height, filming, insets.top, insets.bottom, quick), [width, height, filming, insets.top, insets.bottom, quick]);
  const t = useDerivedValue(() => {
    const raw = filming ? clock.get() : Math.min(END, APP_START + Math.max(0, scroll.get()) / SCROLL_PER_SECOND);
    return quick ? PAGE_TO[pageOf(raw)] - 0.001 : raw;
  });
  useAnimatedReaction(() => pageOf(t.get()), (now, before) => { if (now !== before) scheduleOnRN(setPage, now); });
  const travel = (END - APP_START) * SCROLL_PER_SECOND;
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: UMAR_ART.ground }} accessibilityLabel={`${UMAR_NAME}: ${UMAR_PAGES[page].name}`}
        onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} scrollEnabled={!filming}>
          <Stage f={f} t={t} page={page} />
          <View style={{ height: travel }} />
        </Animated.ScrollView>
        {filming ? null : (
          <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center' }}>
            <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
          </View>
        )}
      </View>
    </ForcePalette>
  );
}

export function UmarCard({ palette, onPress }: { palette: Palette; onPress: () => void }) {
  return (
    <TapRow onPress={onPress} role="link" label={`افتح مشهد ${UMAR_NAME}`} style={{ flexDirection: 'column' }}>
      <Card palette={palette} pad={0} clip bleed>
        <View style={{ backgroundColor: UMAR_ART.ground, paddingVertical: 36, paddingHorizontal: 28, gap: 10, alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: UI_FONT, fontSize: 15, lineHeight: 24, color: UMAR_ART.red }}>{NASAB_LABEL}</Text>
          <Text style={{ fontFamily: UI_FONT, fontSize: 34, lineHeight: 58, color: UMAR_ART.ink, textAlign: 'right' }}>{UMAR_NAME}</Text>
          <View style={{ width: 56, height: 2, backgroundColor: UMAR_ART.red }} />
          <Text style={{ fontFamily: UI_FONT, fontSize: 15, lineHeight: 26, color: UMAR_ART.mute, textAlign: 'right' }}>القُرَشِيُّ العَدَوِيُّ · أَبُو حَفْصٍ · صَاحِبُ رَسُولِ اللهِ ﷺ</Text>
        </View>
      </Card>
    </TapRow>
  );
}
