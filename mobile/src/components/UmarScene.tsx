import { useMemo, useState } from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { FILM_AT, KUNYA_LABEL, MEETS, MEETS_AT, NARRATOR, NARRATOR_AT, NASAB_LABEL, nasab, phraseAt, PROPHET_FIRST, PROPHET_NASAB, PROPHET_STAGGER, RADI, RECORDING_START, ROOTS, ROUND_END, spokenAt, TITLE, UMAR_KEY, UMAR_NAME, UMAR_PAGES, UMAR_REFS } from '@shared/scenes/umar';
import { umarHadithPhrases, umarHadithWords, type HadithWord } from '@shared/scenes/umarText';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import type { QuizSource } from '@shared/quiz/sources';
import Preserved from '@/ui/Preserved';
import { StandardButton } from '@/ui/IconButton';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { goTo } from '@/lib/ways';
import { markedLine } from '@/lib/fonts';
import { dark, ForcePalette, PAGE_GUTTER, UI_FONT, UMAR_ART, type Palette } from '@/lib/theme';

export const openUmar = () => router.push({ pathname: '/scene', params: { id: UMAR_KEY } });

const NAMES = nasab();
const HADITH = umarHadithWords();
const PHRASES = umarHadithPhrases(HADITH);
const LAST_NAME = NAMES.length - 1;
const LAST_PROPHET = PROPHET_NASAB.length - 1;
const ROOTS_ROW = NAMES.findIndex(name => name.text === ROOTS);
const MEETS_ROW = NAMES.findIndex(name => name.text === MEETS_AT);
const MEETS_MOVED_ROW = MEETS_ROW + 7;
const TITLE_AT = TITLE.map(word => spokenAt(word, FILM_AT.companion));
const PAGE_KEYS = ['family', 'kunya', 'companion'] as const;
const REVEAL = 0.5;
const MOVE = 0.45;
const RISE = 18;
const SHRUNK = 0.5;
const FAINT = 0.3;
const SMALL_LINE = 0.42;
const PUSH = 0.6;
const UMAR_ROW = 1.6;
const APP_SPAN = 0.65;
const STEP_PX = 64;

type When = Record<string, number>;

function filmWhen(): When {
  const when: When = { ...FILM_AT, narrator: NARRATOR_AT, nEnd: NAMES[LAST_NAME].at + 0.5 };
  NAMES.forEach((name, i) => { when[`n${i}`] = name.at; if (name.son) when[`s${i}`] = name.son[1]; });
  PROPHET_NASAB.forEach((_, k) => { when[`p${k}`] = PROPHET_FIRST + k * PROPHET_STAGGER; });
  when.pEnd = when[`p${LAST_PROPHET}`] + PROPHET_STAGGER;
  TITLE_AT.forEach((at, i) => { when[`t${i}`] = at; });
  for (let k = 0; k < PHRASES; k++) when[`h${k}`] = phraseAt(k, PHRASES);
  return when;
}

function appWhen(): { when: When; end: number } {
  const when: When = {};
  let step = 0;
  const put = (keys: string[], bin?: string) => {
    for (const key of keys) when[key] = step - 1 + 0.3;
    if (bin) when[bin] = step - 1;
  };
  NAMES.forEach((name, i) => { put([`n${i}`], name.son ? `s${i}` : undefined); step++; });
  put(['nEnd', 'p0']); step++;
  for (let k = 1; k <= LAST_PROPHET; k++) { put([`p${k}`]); step++; }
  put(['pEnd']); step++;
  put(['family', 'qurashi']); step++;
  put(['rootsLit', 'adawi']); step++;
  put(['kunya', 'abu']); step++;
  put(['hafs']); step++;
  put(['companion', 't0']); step++;
  for (let i = 1; i < TITLE.length; i++) { put([`t${i}`]); step++; }
  put(['narrator']); step++;
  for (let k = 0; k < PHRASES; k++) { put([`h${k}`]); step++; }
  return { when, end: step - 1 };
}

const FILM_WHEN = filmWhen();
const FILM_END = ROUND_END + 0.5;
const APP = appWhen();

type Frame = { W: number; H: number; top: number; bottom: number; side: number; spineX: number; colRight: number; colTop: number; colBottom: number; colMid: number;
  rowH: number; big: number; umarBig: number; text: number; title: number; line: number; small: number; bigRight: number; pSpine: number; pRight: number; pStep: number;
  areaL: number; areaR: number; mid: number; quick: boolean; film: boolean; when: When; end: number };
type Placed = { x: number; y: number; s: number; o: number; red: number };
type Box = { x: number; y: number; w: number; h: number };

const ease = (x: number) => { 'worklet'; const c = Math.max(0, Math.min(1, x)); return 1 - (1 - c) * (1 - c) * (1 - c); };
const after = (t: number, at: number, span: number, quick: boolean) => { 'worklet'; return quick ? (t >= at ? 1 : 0) : ease((t - at) / span); };
const at = (f: Frame, now: number, time: number, seconds: number) => { 'worklet'; return after(now, time, f.film ? seconds : APP_SPAN, f.quick); };
const on = (f: Frame, now: number, key: string, seconds: number) => { 'worklet'; return at(f, now, f.when[key], seconds); };
const mix = (a: number, b: number, k: number) => { 'worklet'; return a + (b - a) * k; };
const rowY = (f: Frame, i: number) => { 'worklet'; return i === 0 ? f.colBottom - (UMAR_ROW * f.rowH) / 2 : f.colBottom - UMAR_ROW * f.rowH - (i - 0.5) * f.rowH; };
const prophetY = (f: Frame, j: number) => { 'worklet'; return rowY(f, 0) - j * f.pStep; };
const clampY = (f: Frame, y: number) => { 'worklet'; return Math.max(f.top + f.line, Math.min(f.bottom - f.line, y)); };
const shrunkX = (f: Frame, x: number, k: number) => { 'worklet'; return mix(x, f.spineX + SHRUNK * (x - f.spineX), k); };
const shrunkY = (f: Frame, y: number, k: number) => { 'worklet'; return mix(y, f.colMid + SHRUNK * (y - f.colMid), k); };
const pageOf = (f: Frame, t: number) => { 'worklet'; let page = 0; for (let i = 0; i < PAGE_KEYS.length; i++) if (t >= f.when[PAGE_KEYS[i]]) page = i + 1; return page; };
const pageEnd = (f: Frame, page: number) => { 'worklet'; return page < PAGE_KEYS.length ? f.when[PAGE_KEYS[page]] - 0.001 : f.end; };

function frameOf(W: number, H: number, film: boolean, insetTop: number, insetBottom: number, quick: boolean): Frame {
  const top = film ? 92 : insetTop + 64;
  const bottom = film ? 556 : H - insetBottom - 24;
  const side = film ? 76 : 24;
  const spineX = W - side;
  const colTop = top + 40;
  const colBottom = bottom - 30;
  const rowH = (colBottom - colTop) / (LAST_NAME + UMAR_ROW);
  const small = Math.min(18, rowH * 0.78);
  const colRight = spineX - 10;
  const colW = small * 6.2;
  const bigRight = colRight - colW - 14;
  const pSpine = colRight - colW - 10;
  const pRight = pSpine - 8;
  const row0 = colBottom - (UMAR_ROW * rowH) / 2;
  const meets = colBottom - UMAR_ROW * rowH - (MEETS_ROW - 0.5) * rowH;
  const big = film ? 40 : 48;
  const areaR = spineX + SHRUNK * (pRight - small * 6.8 - spineX) - 18;
  return { W, H, top, bottom, side, spineX, colRight, colTop, colBottom, colMid: (colTop + colBottom) / 2, rowH, big, umarBig: film ? 54 : 64,
    text: film ? 20 : 22, title: film ? 36 : 46, line: markedLine(big), small, bigRight, pSpine, pRight, pStep: (row0 - meets) / PROPHET_NASAB.length,
    areaL: 20, areaR, mid: (top + bottom) / 2, quick, film, when: film ? FILM_WHEN : APP.when, end: film ? FILM_END : APP.end };
}

function Word({ text, size, color, tint = UMAR_ART.red, tail, f, t, place, width, hidden }: { text: string; size: number; color: string; tint?: string; tail?: string; f: Frame;
  t: SharedValue<number>; place: (w: number, now: number) => Placed; width?: SharedValue<number>; hidden?: boolean }) {
  const own = useSharedValue(0);
  const seen = width ?? own;
  const line = markedLine(size);
  const style = useAnimatedStyle(() => {
    const p = place(seen.get(), t.get());
    return { opacity: p.o, transform: [{ translateX: p.x - f.W }, { translateY: p.y - line / 2 }, { scale: p.s }] };
  });
  const tinted = useAnimatedStyle(() => ({ opacity: place(seen.get(), t.get()).red }));
  const look = { fontFamily: UI_FONT, fontSize: size, lineHeight: line, textAlign: 'right' as const };
  const suffix = tail ? <Text style={{ fontFamily: UI_FONT, fontSize: size * 0.55, color: UMAR_ART.ink }}>{` ${tail}`}</Text> : null;
  return (
    <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden}
      style={[{ position: 'absolute', right: 0, top: 0, height: line, transformOrigin: 'right center' }, style]}>
      <View onLayout={(event: LayoutChangeEvent) => seen.set(event.nativeEvent.layout.width)}>
        <Text style={{ ...look, color }}>{text}{suffix}</Text>
        <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', right: 0, top: 0 }, tinted]}>
          <Text style={{ ...look, color: tint }}>{text}{suffix}</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function Name({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const name = NAMES[index];
  const umar = index === 0;
  const size = umar ? f.umarBig : f.big;
  const settleKey = index < LAST_NAME ? `n${index + 1}` : 'nEnd';
  const rest = umar ? (f.small * UMAR_ROW * 0.85) / size : f.small / size;
  return (
    <Word text={name.text} tail={umar ? RADI : undefined} size={size} color={name.accent ? UMAR_ART.red : UMAR_ART.ink} f={f} t={t} place={(_, now) => {
      'worklet';
      const shown = on(f, now, `n${index}`, REVEAL);
      const settled = on(f, now, settleKey, MOVE);
      const family = on(f, now, 'family', 0.6);
      const lit = index === ROOTS_ROW ? on(f, now, 'rootsLit', 0.3) : 0;
      const x = mix(f.bigRight, f.colRight, settled);
      const y = mix(clampY(f, rowY(f, index) - size * 1.15), rowY(f, index), settled) + (1 - shown) * RISE;
      return { x: shrunkX(f, x, family), y: shrunkY(f, y, family), s: mix(1, rest, settled) * mix(1, SHRUNK, family),
        o: shown * mix(1, Math.max(FAINT, lit), family), red: lit };
    }} />
  );
}

function Son({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const son = NAMES[index].son!;
  return (
    <Word text={son[0]} size={16} color={UMAR_ART.red} f={f} t={t} hidden place={(_, now) => {
      'worklet';
      const name = f.when[`n${index}`];
      const shown = on(f, now, `s${index}`, 0.3) * (1 - at(f, now, name + 0.1, 0.3));
      return { x: f.bigRight, y: clampY(f, rowY(f, index) - f.big * 1.15) - f.big * 0.95 + (1 - shown) * RISE * 0.5, s: 1, o: f.quick ? 0 : shown, red: 0 };
    }} />
  );
}

function Prophet({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const settleKey = index < LAST_PROPHET ? `p${index + 1}` : 'pEnd';
  return (
    <Word text={PROPHET_NASAB[index]} size={f.big} color={UMAR_ART.mute} tint={UMAR_ART.ink} f={f} t={t} place={(_, now) => {
      'worklet';
      const shown = on(f, now, `p${index}`, 0.25);
      const settled = on(f, now, settleKey, 0.3);
      const family = on(f, now, 'family', 0.6);
      const y = mix(clampY(f, prophetY(f, index) - f.big * 1.15), prophetY(f, index), settled) + (1 - shown) * RISE;
      return { x: shrunkX(f, f.pRight, family), y: shrunkY(f, y, family), s: mix(1, f.small / f.big, settled) * mix(1, SHRUNK, family),
        o: shown * mix(1, FAINT, family), red: 1 - settled };
    }} />
  );
}

function ProphetLine({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const reach = f.small * 2.4;
  const trunk = useAnimatedStyle(() => {
    const now = t.get();
    let tall = on(f, now, 'p1', 0.3) * ((UMAR_ROW * f.rowH) / 2 + f.pStep / 2);
    for (let j = 2; j <= LAST_PROPHET; j++) tall += on(f, now, `p${j}`, 0.3) * f.pStep;
    tall += on(f, now, 'pEnd', 0.3) * f.pStep * 1.5;
    const family = on(f, now, 'family', 0.6);
    return { left: shrunkX(f, f.pSpine, family) - 1, top: shrunkY(f, f.colBottom - tall, family), height: tall * mix(1, SHRUNK, family), opacity: mix(1, FAINT, family) };
  });
  const join = useAnimatedStyle(() => {
    const now = t.get();
    const family = on(f, now, 'family', 0.6);
    const span = (f.colRight - reach - 4 - f.pSpine) * on(f, now, 'pEnd', 0.45);
    return { left: shrunkX(f, f.pSpine, family), top: shrunkY(f, prophetY(f, PROPHET_NASAB.length), family) - 1, width: span * mix(1, SHRUNK, family), opacity: mix(1, FAINT, family) };
  });
  return <>
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 2, backgroundColor: UMAR_ART.mute }, trunk]} />
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', height: 2, backgroundColor: UMAR_ART.mute }, join]} />
  </>;
}

function Fade({ t, f, from, to, style, children, hidden }: { t: SharedValue<number>; f: Frame; from?: string; to?: string; style: object; children: React.ReactNode; hidden?: boolean }) {
  const animated = useAnimatedStyle(() => {
    const now = t.get();
    const come = from ? on(f, now, from, REVEAL) : 1;
    return { opacity: come * (to ? 1 - on(f, now, to, 0.4) : 1), transform: [{ translateY: (1 - come) * RISE }] };
  });
  return <Animated.View pointerEvents="none" aria-hidden={hidden} accessibilityElementsHidden={hidden} style={[{ position: 'absolute' }, style, animated]}>{children}</Animated.View>;
}

function Rise({ t, f, when, span = REVEAL, rise = RISE, children }: { t: SharedValue<number>; f: Frame; when: string; span?: number; rise?: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const p = on(f, t.get(), when, span);
    return { opacity: p, transform: [{ translateY: (1 - p) * rise }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Meets({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const y = rowY(f, MEETS_ROW);
  const settle = `n${MEETS_ROW + 1}`;
  const reach = f.small * 2.4;
  const moved = rowY(f, MEETS_MOVED_ROW);
  const pointer = useAnimatedStyle(() => {
    const now = t.get();
    const shown = on(f, now, settle, REVEAL) * (1 - on(f, now, 'p0', 0.4));
    return { opacity: shown, transform: [{ scaleX: on(f, now, settle, 0.6) }] };
  });
  const words = useAnimatedStyle(() => {
    const now = t.get();
    const shown = on(f, now, settle, REVEAL) * (1 - on(f, now, 'family', 0.4));
    return { opacity: shown, transform: [{ translateY: mix(y - 17, moved - 17, on(f, now, 'p0', 0.6)) + (1 - on(f, now, settle, REVEAL)) * RISE }] };
  });
  return <>
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: y - 1, right: f.W - f.colRight + reach, width: 26, height: 2, backgroundColor: UMAR_ART.red, transformOrigin: 'right center' }, pointer]} />
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, right: f.W - f.pSpine + 8 }, words]}>
      {MEETS.map(line => <Text key={line} style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 17, color: UMAR_ART.ink, textAlign: 'right' }}>{line}</Text>)}
    </Animated.View>
  </>;
}

function Mark({ f, t, kunyaW, umar }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number>; umar: SharedValue<Box> }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    let tall = 0;
    for (let i = 0; i < NAMES.length; i++) tall += on(f, now, i < LAST_NAME ? `n${i + 1}` : 'nEnd', MOVE) * (i === 0 ? UMAR_ROW : 1) * f.rowH;
    const family = on(f, now, 'family', 0.6);
    const kunya = on(f, now, 'kunya', 0.45);
    const travel = on(f, now, 'h0', 0.7);
    const push = on(f, now, 'companion', PUSH);
    let x = f.spineX - 2, w = 2, h = tall * mix(1, SHRUNK, family);
    let y = shrunkY(f, f.colBottom - tall, family);
    const under = f.mid + f.big * 0.62;
    const kw = Math.max(40, kunyaW.get() * 0.7);
    const c = (f.areaL + f.areaR) / 2;
    const fold = Math.min(1, kunya * 2);
    const open = Math.max(0, kunya * 2 - 1);
    y = mix(y, under, kunya) - push * f.H * 0.3; h = mix(h, 2, fold); x = mix(x, c - kw / 2, kunya); w = mix(w, kw, open);
    const box = umar.get();
    if (box.w > 0) { x = mix(x, box.x, travel); y = mix(y, box.y + box.h * 0.8, travel); w = mix(w, box.w, travel); }
    return { left: x, top: y, width: w, height: h, opacity: tall > 0 ? 1 - push * (1 - travel) : 0 };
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
      const shown = on(f, now, 'qurashi', REVEAL);
      const kunya = on(f, now, 'kunya', 0.45);
      return { x: mix(c + w / 2, lineRight(), kunya), y: mix(f.mid - f.big * 0.95, lineY, kunya) + (1 - shown) * RISE, s: mix(1, SMALL_LINE, kunya), o: shown, red: 0 };
    }} />
    <Word text="العَدَوِيُّ" size={f.big} color={UMAR_ART.ink} f={f} width={widths.adawi} t={t} place={(w, now) => {
      'worklet';
      const out = on(f, now, 'adawi', 0.45);
      const kunya = on(f, now, 'kunya', 0.45);
      const fromX = shrunkX(f, f.colRight, 1);
      const fromY = shrunkY(f, rowY(f, ROOTS_ROW), 1);
      const x = mix(mix(fromX, c + w / 2, out), lineRight() - SMALL_LINE * (widths.qurashi.get() + gap), kunya);
      const y = mix(mix(fromY, f.mid + f.big * 0.95, out), lineY, kunya);
      const s = mix(mix((SHRUNK * f.small) / f.big, 1, out), SMALL_LINE, kunya);
      return { x, y, s, o: f.quick ? (now >= f.when.adawi ? 1 : 0) : Math.max(0, Math.min(1, out * 6)), red: 1 - out };
    }} />
  </>;
}

function Kunya({ f, t, kunyaW }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number> }) {
  const words = [['أَبُو', 'abu'], ['حَفْصٍ', 'hafs']] as const;
  return <>
    <Fade t={t} f={f} from="abu" style={{ left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.big * 1.5, alignItems: 'center' }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 16, lineHeight: 28, color: UMAR_ART.red }}>{KUNYA_LABEL}</Text>
    </Fade>
    <View pointerEvents="none" style={{ position: 'absolute', left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.line / 2, alignItems: 'center' }}>
      <View onLayout={(event: LayoutChangeEvent) => kunyaW.set(event.nativeEvent.layout.width)} style={{ direction: 'rtl', flexDirection: 'row', columnGap: f.big * 0.3 }}>
        {words.map(([word, key]) => (
          <Rise key={word} t={t} f={f} when={key} span={0.25}>
            <Text style={{ fontFamily: UI_FONT, fontSize: f.big, lineHeight: f.line, color: UMAR_ART.ink }}>{word}</Text>
          </Rise>
        ))}
      </View>
    </View>
  </>;
}

function Ref({ f, t, text, from, to }: { f: Frame; t: SharedValue<number>; text: string; from?: string; to?: string }) {
  return (
    <Fade t={t} f={f} from={from} to={to} style={{ left: f.areaL, right: f.side, top: f.bottom - 18 }}>
      <Text numberOfLines={1} style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 18, color: UMAR_ART.mute, textAlign: 'right' }}>{text}</Text>
    </Fade>
  );
}

function HadithPhraseWord({ word, t, f, onUmar }: { word: HadithWord; t: SharedValue<number>; f: Frame; onUmar?: (event: LayoutChangeEvent) => void }) {
  return (
    <View onLayout={onUmar}>
      <Rise t={t} f={f} when={`h${word.phrase}`} span={0.4} rise={RISE * 0.6}>
        <Preserved passage={word.words} quran={UMAR_ART.ink} selectable={false} style={{ fontFamily: UI_FONT, fontSize: f.text, lineHeight: f.text * (f.film ? 1.75 : 1.95), color: UMAR_ART.ink }} />
      </Rise>
    </View>
  );
}

const companionTop = (f: Frame) => { 'worklet'; return f.top - (f.film ? 6 : 0); };

function Companion({ f, t, umar, flow, lifted }: { f: Frame; t: SharedValue<number>; umar: SharedValue<Box>; flow: SharedValue<{ x: number; y: number }>; lifted: SharedValue<number> }) {
  const width = f.W - f.areaL - f.side;
  const room = f.bottom - 24 - companionTop(f);
  const [pad, setPad] = useState(0);
  const measured = (event: LayoutChangeEvent) => {
    const next = f.film ? 0 : Math.max(0, Math.round((room - event.nativeEvent.layout.height) / 2));
    lifted.set(next);
    if (next !== pad) setPad(next);
  };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: f.areaL, width, top: companionTop(f) + pad }}>
      <View onLayout={measured} style={{ gap: f.film ? 2 : 14 }}>
      <View style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: f.title * 0.25 }}>
        {TITLE.map((word, i) => (
          <Rise key={word} t={t} f={f} when={`t${i}`}>
            <Text style={{ fontFamily: UI_FONT, fontSize: f.title, lineHeight: markedLine(f.title), color: UMAR_ART.ink }}>{word}</Text>
          </Rise>
        ))}
      </View>
      <Rise t={t} f={f} when="narrator" rise={0}>
        <Text style={{ fontFamily: UI_FONT, fontSize: f.film ? 14 : 16, lineHeight: f.film ? 24 : 28, color: UMAR_ART.mute, textAlign: 'center' }}>{NARRATOR}</Text>
      </Rise>
      <View onLayout={(event: LayoutChangeEvent) => flow.set({ x: event.nativeEvent.layout.x, y: event.nativeEvent.layout.y })}
        style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: f.text * 0.3 }}>
        {HADITH.map((word, i) => (
          <HadithPhraseWord key={i} word={word} t={t} f={f} onUmar={word.umar ? event => {
            const { x, y, width: w, height: h } = event.nativeEvent.layout;
            umar.set({ x, y, w, h });
          } : undefined} />
        ))}
      </View>
    </View>
    </View>
  );
}

function Stage({ f, t, page }: { f: Frame; t: SharedValue<number>; page: number }) {
  const kunyaW = useSharedValue(0);
  const umar = useSharedValue<Box>({ x: 0, y: 0, w: 0, h: 0 });
  const flow = useSharedValue({ x: 0, y: 0 });
  const lifted = useSharedValue(0);
  const qurashi = useSharedValue(0);
  const adawi = useSharedValue(0);
  const past = useAnimatedStyle(() => {
    const q = on(f, t.get(), 'companion', PUSH);
    return { opacity: 1 - q, transform: [{ translateY: -q * f.H * 0.3 }] };
  });
  const next = useAnimatedStyle(() => {
    const q = on(f, t.get(), 'companion', PUSH);
    return { opacity: q, transform: [{ translateY: (1 - q) * f.H * 0.3 }] };
  });
  const third = page === 3;
  const umarBox = useDerivedValue(() => {
    const box = umar.get();
    const q = on(f, t.get(), 'companion', PUSH);
    const place = flow.get();
    return { ...box, x: f.areaL + place.x + box.x, y: companionTop(f) + lifted.get() + place.y + box.y + (1 - q) * f.H * 0.3 };
  });
  return (
    <View style={{ width: f.W, height: f.H, backgroundColor: UMAR_ART.ground, overflow: 'hidden', direction: 'ltr' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, past]} aria-hidden={third} accessibilityElementsHidden={third}
        importantForAccessibility={third ? 'no-hide-descendants' : 'auto'}>
        <Fade t={t} f={f} to="family" style={{ right: f.side, top: f.top - 11 }}>
          <Text style={{ fontFamily: UI_FONT, fontSize: 18, lineHeight: markedLine(18), color: UMAR_ART.red, textAlign: 'right' }}>{NASAB_LABEL}</Text>
        </Fade>
        {NAMES.map((_, i) => (i ? <Son key={`son${i}`} index={i} f={f} t={t} /> : null))}
        <ProphetLine f={f} t={t} />
        {PROPHET_NASAB.map((_, j) => <Prophet key={`p${j}`} index={j} f={f} t={t} />)}
        {NAMES.map((_, i) => <Name key={i} index={i} f={f} t={t} />)}
        <Meets f={f} t={t} />
        <Family f={f} t={t} widths={{ qurashi, adawi }} />
        <Kunya f={f} t={t} kunyaW={kunyaW} />
        <Ref f={f} t={t} text={UMAR_REFS.nasab} to="kunya" />
        <Ref f={f} t={t} text={UMAR_REFS.kunya} from="kunya" />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, next]} aria-hidden={!third} accessibilityElementsHidden={!third}
        importantForAccessibility={third ? 'auto' : 'no-hide-descendants'}>
        <Companion f={f} t={t} umar={umar} flow={flow} lifted={lifted} />
        <Ref f={f} t={t} text={UMAR_REFS.companion} from="companion" />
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
    clock.set(Math.min(FILM_END, RECORDING_START + (frame.timestamp - began.get()) / 1000));
  }, filming);
  const f = useMemo(() => frameOf(width, height, filming, insets.top, insets.bottom, quick), [width, height, filming, insets.top, insets.bottom, quick]);
  const t = useDerivedValue(() => {
    const raw = filming ? clock.get() : Math.min(f.end, Math.max(0, scroll.get()) / STEP_PX);
    return quick ? pageEnd(f, pageOf(f, raw)) : raw;
  });
  useAnimatedReaction(() => pageOf(f, t.get()), (now, before) => { if (now !== before) scheduleOnRN(setPage, now); });
  const steps = useMemo(() => Array.from({ length: APP.end + 1 }, (_, k) => k * STEP_PX), []);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: UMAR_ART.ground }} accessibilityLabel={`${UMAR_NAME}: ${UMAR_PAGES[page].name}`}
        onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} scrollEnabled={!filming}
          snapToOffsets={steps} snapToEnd={false} decelerationRate="fast">
          <Stage f={f} t={t} page={page} />
          <View style={{ height: APP.end * STEP_PX }} />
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

const CARD_RATIO = 5 / 4;
const CARD_MOST_OF_SCREEN = 0.6;

export const umarSources = (): QuizSource[] => [
  { book: 'سير أعلام النبلاء', author: 'الذهبي', at: '٣/٧١، ٤/٥، ٤/١٢٤، ٦/٣٣٢' },
  { book: 'زاد المعاد', author: 'ابن قيم الجوزية', at: '١/١٠٤' },
  { book: 'صحيح البخاري', author: 'البخاري', at: '٣٦٨٥' },
];

type CoverLook = 'swiss' | 'centred';
const COVER_LOOK: CoverLook = 'swiss';
const COVER_PAD = 16;
const SUBTITLE = 'القُرَشِيُّ العَدَوِيُّ · أَبُو حَفْصٍ · صَاحِبُ رَسُولِ اللهِ ﷺ';
const [FIRST_NAME, ...FATHER] = UMAR_NAME.split(' ');

function UmarCover({ width, height, look = COVER_LOOK }: { width: number; height: number; look?: CoverLook }) {
  if (look === 'swiss') {
    const huge = Math.min(width * 0.34, height * 0.36);
    return (
      <View style={{ width, height, backgroundColor: UMAR_ART.ground, padding: COVER_PAD, direction: 'ltr', alignItems: 'flex-end', justifyContent: 'center' }}>
        <Text style={{ fontFamily: UI_FONT, fontSize: huge, lineHeight: markedLine(huge), color: UMAR_ART.ink, textAlign: 'right', marginBottom: -huge * 0.5 }}>
          {FIRST_NAME}<Text style={{ fontFamily: UI_FONT, fontSize: huge * 0.22, color: UMAR_ART.mute }}>{` ${RADI}`}</Text>
        </Text>
        <Text style={{ fontFamily: UI_FONT, fontSize: 26, lineHeight: markedLine(26), color: UMAR_ART.ink, textAlign: 'right' }}>{FATHER.join(' ')}</Text>
        <View style={{ width: 48, height: 2, backgroundColor: UMAR_ART.red, marginTop: 14, marginBottom: 14 }} />
        <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'right' }}>{SUBTITLE}</Text>
      </View>
    );
  }
  const big = Math.min(44, width * 0.1);
  return (
    <View style={{ width, height, backgroundColor: UMAR_ART.ground, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: PAGE_GUTTER }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: big, lineHeight: markedLine(big), color: UMAR_ART.ink, textAlign: 'center' }}>
        {UMAR_NAME}<Text style={{ fontFamily: UI_FONT, fontSize: big * 0.6, color: UMAR_ART.mute }}>{` ${RADI}`}</Text>
      </Text>
      <View style={{ width: big * 1.6, height: 2, backgroundColor: UMAR_ART.red }} />
      <Text style={{ fontFamily: UI_FONT, fontSize: 16, lineHeight: 28, color: UMAR_ART.mute, textAlign: 'center' }}>{SUBTITLE}</Text>
    </View>
  );
}

export function UmarCard({ palette, width, onPress, sources = false, bleed = false }: { palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const inside = useInsideCard();
  const { height: screen } = useWindowDimensions();
  const box = Math.min(width * CARD_RATIO, screen * CARD_MOST_OF_SCREEN);
  const cover = <UmarCover width={width} height={box} />;
  const body = (
    <View style={{ gap: 10 }}>
      {bleed ? (inside ? cover : <Card palette={palette} pad={0} clip bleed>{cover}</Card>) : <View style={{ alignSelf: 'center' }}><Card palette={palette} pad={0} clip>{cover}</Card></View>}
      <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right', paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>{`${UMAR_NAME}: نَسَبُهُ، وكُنْيَتُهُ، وصُحْبَتُهُ`}</Text>
    </View>
  );
  const card = onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${UMAR_NAME}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
  return sources ? <View style={{ gap: 6 }}>{card}<SourceLine sources={sourcesOf(umarSources())} palette={palette} /></View> : card;
}
