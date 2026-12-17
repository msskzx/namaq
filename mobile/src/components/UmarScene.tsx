import { useMemo, useState } from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { FILM_AT, KUNYA_LABEL, MEETS, MEETS_AT, NARRATOR, NARRATOR_AT, NASAB_LABEL, nasab, phraseAt, PICTURE_LEAD, PROPHET_NASAB, PROPHET_STAGGER, RADI, RECORDING_START, ROOTS, SCENE_END, SIYAR_PAGES, siyarBooks, spokenAt, TITLE, UMAR_KEY, UMAR_NAME, UMAR_PAGES, UMAR_REFS } from '@shared/scenes/umar';
import { umarHadithPhrases, umarHadithWords, umarIsnad } from '@shared/scenes/umarText';
import Preserved from '@/ui/Preserved';
import { at, boxOf, Fade, gridOf, GridLines, FAINT, LEAVE, HadithWords, mix, NO_BOX, on, PUSH, pushOffset, Ref, REVEAL, Rise, RISE, useSlots, Word, type Box, type Frame, type When, sceneLine } from './umar/parts';
import { Black, Khalifa, laterApp, laterFilm, LATER_KEYS, laterMark, RasulMove, useLaterBoxes, Virtues, type LaterBoxes } from './umar/later';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import type { QuizSource } from '@shared/quiz/sources';
import { StandardButton } from '@/ui/IconButton';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { goTo } from '@/lib/ways';
import { dark, ForcePalette, PAGE_GUTTER, UI_FONT, UMAR_ART, type Palette } from '@/lib/theme';

export const openUmar = () => router.push({ pathname: '/scene', params: { id: UMAR_KEY } });

const NAMES = nasab();
const HADITH = umarHadithWords();
const COMPANION_ISNAD = umarIsnad('companion');
const PHRASES = umarHadithPhrases(HADITH);
const LAST_NAME = NAMES.length - 1;
const LAST_PROPHET = PROPHET_NASAB.length - 1;
const ROOTS_ROW = NAMES.findIndex(name => name.text === ROOTS);
const MEETS_ROW = NAMES.findIndex(name => name.text === MEETS_AT);
const TITLE_AT = TITLE.map(word => spokenAt(word, FILM_AT.companion));
const PAGE_KEYS = ['family', 'kunya', 'companion', ...LATER_KEYS];
const MOVE = 0.45;
const SHRUNK = 0.5;
const SMALL_LINE = 0.42;
const UMAR_ROW = 2;
const ROW_PITCH = 1.8;
const STEP_PX = 64;
const SALLA = 0.6;
const APP_STAGGER = 0.05;
const ENTER = 0.25;

function filmWhen(): When {
  const when: When = { ...FILM_AT, narrator: NARRATOR_AT, nEnd: NAMES[LAST_NAME].at + 0.5 };
  NAMES.forEach((name, i) => { when[`n${i}`] = name.at; if (name.son) when[`s${i}`] = name.son[1]; });
  when.kSettle = when[`n${MEETS_ROW + 1}`];
  PROPHET_NASAB.forEach((_, k) => { when[`p${k}`] = when.kSettle + k * PROPHET_STAGGER; });
  when.pEnd = when[`p${LAST_PROPHET}`] + PROPHET_STAGGER;
  TITLE_AT.forEach((at, i) => { when[`t${i}`] = at; });
  for (let k = 0; k < PHRASES; k++) when[`h${k}`] = phraseAt(k, PHRASES);
  laterFilm(when);
  return when;
}

function appWhen(): { when: When; end: number } {
  const when: When = {};
  let step = 0;
  const put = (keys: string[], bin?: string) => {
    keys.forEach((key, k) => { when[key] = step - 1 + 0.3 + k * APP_STAGGER; });
    if (bin) when[bin] = step - 1;
  };
  NAMES.forEach((name, i) => {
    put([`n${i}`], name.son ? `s${i}` : undefined); step++;
    if (i !== MEETS_ROW) return;
    put(['kSettle', 'p0']);
    for (let k = 1; k <= LAST_PROPHET; k++) when[`p${k}`] = when.p0 + k * APP_STAGGER;
    when.pEnd = when.p0 + APP_STAGGER;
    step++;
  });
  put(['nEnd']); step++;
  put(['family', 'qurashi']); step++;
  put(['rootsLit', 'adawi']); step++;
  put(['kunya', 'abu']); step++;
  put(['hafs']); step++;
  put(['companion', 't0']); step++;
  for (let i = 1; i < TITLE.length; i++) { put([`t${i}`]); step++; }
  put(['narrator']); step++;
  for (let k = 0; k < PHRASES; k++) { put([`h${k}`]); step++; }
  laterApp(when, keys => { put(keys); step++; });
  return { when, end: step - 1 };
}

const FILM_WHEN = filmWhen();
const FILM_END = SCENE_END;
const APP = appWhen();

const rowY = (f: Frame, i: number) => { 'worklet'; return i === 0 ? f.colBottom - (UMAR_ROW * f.rowH) / 2 : f.colBottom - UMAR_ROW * f.rowH - (i - 0.5) * f.rowH; };
const prophetY = (f: Frame, j: number) => { 'worklet'; return rowY(f, j + 1); };
const clampY = (f: Frame, y: number) => { 'worklet'; return Math.max(f.top + f.line, Math.min(f.bottom - f.line, y)); };
const settleOf = (i: number) => { 'worklet'; return i === MEETS_ROW ? 'kSettle' : i < LAST_NAME ? `n${i + 1}` : 'nEnd'; };
const settledRows = (f: Frame, now: number) => { 'worklet'; let rows = 0; for (let i = 0; i < NAMES.length; i++) rows += on(f, now, settleOf(i), MOVE) * (i === 0 ? UMAR_ROW : 1); return rows; };
const MEETS_LINE = 0.62;
const meetsSize = (f: Frame) => { 'worklet'; return f.film ? 15 : 18; };
const meetsTall = (f: Frame) => { 'worklet'; return sceneLine(meetsSize(f)) * MEETS_LINE * MEETS.length; };
const BIG_ROOM = 1.9;
const kCap = (f: Frame) => { 'worklet'; return (f.colBottom - f.top - f.big * BIG_ROOM - meetsTall(f) - 12) / (f.colBottom - rowY(f, MEETS_ROW)); };
const stretch = (f: Frame, now: number) => {
  'worklet';
  const k = Math.min(f.kMax, (LAST_NAME + UMAR_ROW) / Math.max(1, settledRows(f, now)));
  return mix(k, Math.min(k, kCap(f)), on(f, now, 'p0', MOVE));
};
const zoomY = (f: Frame, y: number, k: number) => { 'worklet'; return f.colBottom - k * (f.colBottom - y); };
const colsAt = (f: Frame, k: number) => { 'worklet'; const colW = f.colW * k; return { bigRight: f.colRight - colW - 14, pSpine: f.colRight - colW - 10, pRight: f.colRight - colW - 18 }; };
const junctionY = (f: Frame, k: number) => { 'worklet'; return zoomY(f, rowY(f, MEETS_ROW), k); };
const bigY = (f: Frame, index: number, k: number, now: number) => {
  'worklet';
  const own = clampY(f, zoomY(f, rowY(f, index), k));
  if (index <= MEETS_ROW) return own;
  const clear = Math.max(f.top + f.big * 0.95, (f.top + junctionY(f, k) - meetsTall(f) - 6) / 2);
  return mix(own, clear, on(f, now, 'p0', REVEAL));
};
const shrunkX = (f: Frame, x: number, k: number) => { 'worklet'; return mix(x, f.spineX + SHRUNK * (x - f.spineX), k); };
const shrunkY = (f: Frame, y: number, k: number) => { 'worklet'; return mix(y, f.colMid + SHRUNK * (y - f.colMid), k); };
const pageOf = (f: Frame, t: number) => { 'worklet'; let page = 0; for (let i = 0; i < PAGE_KEYS.length; i++) if (t >= f.when[PAGE_KEYS[i]]) page = i + 1; return page; };
const pageEnd = (f: Frame, page: number) => { 'worklet'; return page < PAGE_KEYS.length ? f.when[PAGE_KEYS[page]] - 0.001 : f.end; };

function frameOf(W: number, H: number, film: boolean, insetTop: number, insetBottom: number, quick: boolean): Frame {
  const top = film ? 86 : insetTop + 64;
  const bottom = film ? 560 : H - insetBottom - 24;
  const side = film ? 72 : 24;
  const spineX = W - side;
  const grid = gridOf(W, 20, side, top, bottom);
  const snap = (y: number) => grid.top + Math.round((y - grid.top) / grid.row) * grid.row;
  const colTop = snap(top + 34);
  const colBottom = snap(bottom - 26);
  const rowH = (colBottom - colTop) / (LAST_NAME + UMAR_ROW);
  const small = rowH / ROW_PITCH;
  const colRight = spineX - 10;
  const colW = small * 4.8;
  const kMax = (film ? 22 : 30) / small;
  const bigRight = colRight - colW - 14;
  const pSpine = colRight - colW - 10;
  const pRight = pSpine - 8;
  const big = film ? 50 : 62;
  const areaR = spineX + SHRUNK * (pRight - small * 6.8 - spineX) - 18;
  return { W, H, top, bottom, side, spineX, colRight, colTop, colBottom, colMid: (colTop + colBottom) / 2, rowH, colW, kMax, big, umarBig: film ? 66 : 80,
    text: film ? 20 : H >= 860 ? 25 : 23, title: film ? 36 : 52, line: sceneLine(big), small, bigRight, pSpine, pRight,
    areaL: grid.left, areaR, mid: snap((top + bottom) / 2), person: film ? 20 : 26, nameSize: film ? 16 : 20, nameRow: film ? 30 : 40,
    later: film ? { zuhri: 20, rashidun: 15, ashara: 16, mahbub: 18 } : { zuhri: 22, rashidun: 20, ashara: 20, mahbub: 22 }, grid, quick, film, when: film ? FILM_WHEN : APP.when, end: film ? FILM_END : APP.end };
}

function Name({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const name = NAMES[index];
  const umar = index === 0;
  const size = umar ? f.umarBig : f.big;
  const settleKey = settleOf(index);
  const rest = umar ? (f.small * UMAR_ROW * 0.9) / size : f.small / size;
  return (
    <Word text={name.text} tail={umar ? RADI : undefined} size={size} color={name.accent ? UMAR_ART.red : UMAR_ART.ink} f={f} t={t} place={(w, now) => {
      'worklet';
      const k = stretch(f, now);
      const cols = colsAt(f, k);
      const fit = w > 0 ? Math.min(1, (cols.bigRight - f.areaL) / w) : 1;
      const shown = index === 0 ? on(f, now, 'n0', REVEAL) : at(f, now, f.when[`n${index}`] + ENTER, REVEAL);
      const settled = on(f, now, settleKey, MOVE);
      const family = on(f, now, 'family', 0.6);
      const lit = index === ROOTS_ROW ? on(f, now, 'rootsLit', 0.3) : 0;
      const x = mix(cols.bigRight, f.colRight, settled);
      const y = mix(bigY(f, index, k, now), zoomY(f, rowY(f, index), k), settled) + (1 - shown) * RISE;
      return { x: shrunkX(f, x, family), y: shrunkY(f, y, family), s: mix(fit, rest * k, settled) * mix(1, SHRUNK, family),
        o: shown * mix(1, Math.max(FAINT, lit), family), red: 0 };
    }} />
  );
}

function Son({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  const son = NAMES[index].son!;
  return (
    <Word text={son[0]} size={16} color={UMAR_ART.mute} f={f} t={t} hidden place={(_, now) => {
      'worklet';
      const name = f.when[`n${index}`];
      const shown = on(f, now, `s${index}`, 0.3) * (1 - at(f, now, name + 0.1, 0.3));
      const k = stretch(f, now);
      return { x: colsAt(f, k).bigRight, y: bigY(f, index, k, now) - f.big * 0.95 + (1 - shown) * RISE * 0.5, s: 1, o: f.quick ? 0 : shown, red: 0 };
    }} />
  );
}

function Prophet({ index, f, t }: { index: number; f: Frame; t: SharedValue<number> }) {
  return (
    <Word text={PROPHET_NASAB[index]} size={f.small} color={UMAR_ART.mute} f={f} t={t} place={(_, now) => {
      'worklet';
      const shown = on(f, now, `p${index}`, 0.3);
      const family = on(f, now, 'family', 0.6);
      const k = stretch(f, now);
      const y = zoomY(f, prophetY(f, index), k) + (1 - shown) * RISE;
      return { x: shrunkX(f, colsAt(f, k).pRight, family), y: shrunkY(f, y, family), s: k * mix(1, SHRUNK, family), o: shown * mix(1, FAINT, family), red: 0 };
    }} />
  );
}

function ProphetLine({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const trunk = useAnimatedStyle(() => {
    const now = t.get();
    const k = stretch(f, now);
    const foot = prophetY(f, 0) + f.rowH * 0.5;
    let reach = f.rowH * on(f, now, 'p0', 0.3);
    for (let j = 1; j <= LAST_PROPHET; j++) reach += on(f, now, `p${j}`, 0.3) * f.rowH;
    const top = zoomY(f, mix(foot - reach, rowY(f, MEETS_ROW), on(f, now, 'pEnd', 0.3)), k);
    const bottom = zoomY(f, foot, k);
    const family = on(f, now, 'family', 0.6);
    return { left: shrunkX(f, colsAt(f, k).pSpine, family) - 1, top: shrunkY(f, top, family), height: (bottom - top) * mix(1, SHRUNK, family), opacity: mix(1, FAINT, family) };
  });
  const join = useAnimatedStyle(() => {
    const now = t.get();
    const family = on(f, now, 'family', 0.6);
    const k = stretch(f, now);
    const pSpine = colsAt(f, k).pSpine;
    const span = (f.colRight - f.small * k * 2.4 - 4 - pSpine) * on(f, now, 'pEnd', 0.45);
    return { left: shrunkX(f, pSpine, family), top: shrunkY(f, junctionY(f, k), family) - 1, width: span * mix(1, SHRUNK, family), opacity: mix(1, FAINT, family) };
  });
  return <>
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 2, backgroundColor: UMAR_ART.mute }, trunk]} />
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', height: 2, backgroundColor: UMAR_ART.mute }, join]} />
  </>;
}

function Meets({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const size = meetsSize(f);
  const words = useAnimatedStyle(() => {
    const now = t.get();
    const k = stretch(f, now);
    const shown = on(f, now, 'p0', REVEAL) * (1 - on(f, now, 'family', 0.4));
    return { opacity: shown, top: junctionY(f, k) - meetsTall(f) - 6 + (1 - on(f, now, 'p0', REVEAL)) * RISE, right: f.W - (f.colRight - f.small * k * 2.4 - 8) };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, words]}>
      {MEETS.map(line => <Text key={line} style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size) * MEETS_LINE, color: UMAR_ART.ink, textAlign: 'right' }}>{line}</Text>)}
    </Animated.View>
  );
}

function Mark({ f, t, kunyaW, umar, sahib, adawi, later }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number>; umar: SharedValue<Box>; sahib: SharedValue<Box>;
  adawi: SharedValue<number>; later: LaterBoxes }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const tall = settledRows(f, now) * f.rowH * stretch(f, now);
    const family = on(f, now, 'family', 0.6);
    const toAdawi = on(f, now, 'adawi', 0.6);
    const kunya = on(f, now, 'kunya', 0.45);
    const toSahib = on(f, now, 't0', 0.6);
    const travel = on(f, now, 'h0', 0.7);
    const push = on(f, now, 'companion', PUSH);
    let x = f.spineX - 2, w = 2, h = tall * mix(1, SHRUNK, family);
    let y = shrunkY(f, f.colBottom - tall, family);
    const c = (f.areaL + f.areaR) / 2;
    const aw = adawi.get();
    const fold = Math.min(1, toAdawi * 2);
    const open = Math.max(0, toAdawi * 2 - 1);
    y = mix(y, f.mid + f.big * 0.95 + f.big * 0.72, toAdawi); h = mix(h, 2, fold); x = mix(x, c - aw / 2, toAdawi); w = mix(w, Math.max(2, aw), open);
    const kw = kunyaW.get();
    y = mix(y, f.mid + f.big * 0.72, kunya); x = mix(x, c - kw / 2, kunya); w = mix(w, kw, kunya);
    const s = sahib.get();
    if (s.w > 0) { x = mix(x, s.x, toSahib); y = mix(y, s.y + s.h * 0.8, toSahib); w = mix(w, s.w, toSahib); }
    y -= push * f.H * 0.3 * (1 - toSahib);
    const box = umar.get();
    if (box.w > 0) { x = mix(x, box.x, travel); y = mix(y, box.y + box.h * 0.8, travel); w = mix(w, box.w, travel); }
    const next = laterMark(f, now, later, x, y, w);
    return { left: next.x, top: next.y, width: next.w, height: h, opacity: tall > 0 ? next.fade : 0 };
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
      return { x, y, s, o: f.quick ? (now >= f.when.adawi ? 1 : 0) : Math.max(0, Math.min(1, out * 6)), red: 1 };
    }} />
  </>;
}

function Kunya({ f, t, kunyaW }: { f: Frame; t: SharedValue<number>; kunyaW: SharedValue<number> }) {
  const words = [['أَبُو', 'abu'], ['حَفْصٍ', 'hafs']] as const;
  return <>
    <Fade t={t} f={f} from="abu" style={{ left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.big * 1.5, alignItems: 'center' }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 16, lineHeight: 28, color: UMAR_ART.mute }}>{KUNYA_LABEL}</Text>
    </Fade>
    <View pointerEvents="none" style={{ position: 'absolute', left: f.areaL, width: f.areaR - f.areaL, top: f.mid - f.line / 2, alignItems: 'center' }}>
      <View onLayout={(event: LayoutChangeEvent) => kunyaW.set(event.nativeEvent.layout.width)} style={{ direction: 'rtl', flexDirection: 'row', columnGap: f.big * 0.3 }}>
        {words.map(([word, key]) => (
          <Rise key={word} t={t} f={f} when={key} span={0.25}>
            <Text style={{ fontFamily: UI_FONT, fontSize: f.big, lineHeight: f.line, color: UMAR_ART.red }}>{word}</Text>
          </Rise>
        ))}
      </View>
    </View>
  </>;
}

const companionTop = (f: Frame) => { 'worklet'; return f.top - (f.film ? 6 : 0); };
const flowLeft = (_f: Frame) => { 'worklet'; return 0; };

function Companion({ f, t, umar, flow, lifted, rasul }: { f: Frame; t: SharedValue<number>; umar: SharedValue<Box>; flow: SharedValue<{ x: number; y: number }>; lifted: SharedValue<number>;
  rasul: SharedValue<Box[]> }) {
  const width = f.W - f.areaL - f.side;
  const room = f.bottom - 24 - companionTop(f);
  const putRasul = useSlots(rasul);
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
          <Rise key={word} t={t} f={f} when={`t${i}`} gone={i ? 'khalifa' : undefined}
            onLayout={event => putRasul(i, boxOf(event))}>
            <Text style={{ fontFamily: UI_FONT, fontSize: word === TITLE[TITLE.length - 1] ? f.title * SALLA : f.title, lineHeight: sceneLine(f.title), color: i ? UMAR_ART.ink : UMAR_ART.red }}>{word}</Text>
          </Rise>
        ))}
      </View>
      <Rise t={t} f={f} when="narrator" rise={0}>
        {f.film ? <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'center' }}>{NARRATOR}</Text>
          : <Preserved passage={COMPANION_ISNAD!} quran={UMAR_ART.mute} selectable={false} style={{ fontFamily: UI_FONT, fontSize: 13, lineHeight: 22, color: UMAR_ART.mute, textAlign: 'center' }} />}
      </Rise>
      <View onLayout={(event: LayoutChangeEvent) => flow.set({ x: event.nativeEvent.layout.x, y: event.nativeEvent.layout.y })}>
        <HadithWords words={HADITH} prefix="h" size={f.text} t={t} f={f} umar={box => umar.set(box)} />
      </View>
    </View>
    </View>
  );
}

function Stage({ f, t, page, later, grid }: { f: Frame; t: SharedValue<number>; page: number; later: LaterBoxes; grid: boolean }) {
  const rasul = useSharedValue<Box[]>([NO_BOX, NO_BOX, NO_BOX, NO_BOX]);
  const kunyaW = useSharedValue(0);
  const umar = useSharedValue<Box>({ x: 0, y: 0, w: 0, h: 0 });
  const flow = useSharedValue({ x: 0, y: 0 });
  const lifted = useSharedValue(0);
  const qurashi = useSharedValue(0);
  const adawi = useSharedValue(0);
  const past = useAnimatedStyle(() => {
    const q = on(f, t.get(), 'companion', PUSH);
    return { opacity: 1 - on(f, t.get(), 'companion', LEAVE), transform: [{ translateY: -q * f.H * 0.3 }] };
  });
  const next = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: on(f, now, 'companion', PUSH) ** 2 * (1 - on(f, now, 'khalifa', LEAVE)), transform: [{ translateY: pushOffset(f, now, 'companion', 'khalifa') }] };
  });
  const rasulFrom = useDerivedValue(() => {
    const words = rasul.get();
    return { right: f.areaL + flowLeft(f) + words[1].x + words[1].w, cy: companionTop(f) + lifted.get() + words[1].y + words[1].h / 2, size: f.title };
  });
  const third = page === 3;
  const umarBox = useDerivedValue(() => {
    const box = umar.get();
    const q = on(f, t.get(), 'companion', PUSH);
    const place = flow.get();
    return { ...box, x: f.areaL + place.x + box.x, y: companionTop(f) + lifted.get() + place.y + box.y + (1 - q) * f.H * 0.3 - on(f, t.get(), 'khalifa', PUSH) * f.H * 0.3 };
  });
  const sahibBox = useDerivedValue(() => {
    const box = rasul.get()[0];
    const q = on(f, t.get(), 'companion', PUSH);
    return { ...box, x: f.areaL + flowLeft(f) + box.x, y: companionTop(f) + lifted.get() + box.y + (1 - q) * f.H * 0.3 - on(f, t.get(), 'khalifa', PUSH) * f.H * 0.3 };
  });
  return (
    <View style={{ width: f.W, height: f.H, backgroundColor: UMAR_ART.ground, overflow: 'hidden', direction: 'ltr' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, past]} aria-hidden={third} accessibilityElementsHidden={third}
        importantForAccessibility={third ? 'no-hide-descendants' : 'auto'}>
        <Fade t={t} f={f} to="family" style={{ right: f.side, top: f.top - 11 }}>
          <Text style={{ fontFamily: UI_FONT, fontSize: 18, lineHeight: sceneLine(18), color: UMAR_ART.mute, textAlign: 'right' }}>{NASAB_LABEL}</Text>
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
        <Companion f={f} t={t} umar={umar} flow={flow} lifted={lifted} rasul={rasul} />
        <Ref f={f} t={t} text={UMAR_REFS.companion} from="companion" />
      </Animated.View>
      <Khalifa f={f} t={t} boxes={later} shown={page === 4 || page === 5} />
      <Virtues f={f} t={t} boxes={later} shown={page >= 6} />
      <RasulMove f={f} t={t} boxes={later} from={rasulFrom} />
      <Mark f={f} t={t} kunyaW={kunyaW} umar={umarBox} sahib={sahibBox} adawi={adawi} later={later} />
      <Black f={f} t={t} />
      {grid ? <GridLines f={f} /> : null}
    </View>
  );
}

export default function UmarScene() {
  const { film, grid } = useLocalSearchParams<{ film?: string; grid?: string }>();
  const filming = film === '1';
  const reduced = useReducedMotion();
  const reading = useScreenReader();
  const quick = reduced || reading;
  const insets = useSafeAreaInsets();
  const { width, height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const clock = useSharedValue(RECORDING_START + PICTURE_LEAD);
  const [page, setPage] = useState(0);
  const later = useLaterBoxes();
  const began = useSharedValue(-1);
  useFrameCallback(frame => {
    if (began.get() < 0) began.set(frame.timestamp);
    clock.set(Math.min(FILM_END, RECORDING_START + PICTURE_LEAD + (frame.timestamp - began.get()) / 1000));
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
          <Stage f={f} t={t} page={page} later={later} grid={grid === '1'} />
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
  ...siyarBooks([...SIYAR_PAGES.kunya, ...SIYAR_PAGES.khalifa, ...SIYAR_PAGES.nasab]).map(book => ({ ...book, author: 'الذهبي' })),
  { book: 'زاد المعاد', author: 'ابن قيم الجوزية', at: '١/١٠٤' },
  { book: 'صحيح البخاري', author: 'البخاري', at: '٣٦٦٢، ٣٦٨٥' },
  { book: 'سنن الترمذي', author: 'الترمذي', at: '٢٦٧٦، ٣٧٤٨' },
];

const COVER_PAD = 16;
const SUBTITLE = 'القُرَشِيُّ العَدَوِيُّ · أَبُو حَفْصٍ · صَاحِبُ رَسُولِ اللهِ ﷺ';
const [FIRST_NAME, ...FATHER] = UMAR_NAME.split(' ');

function UmarCover({ width, height }: { width: number; height: number }) {
  const huge = Math.min(width * 0.34, height * 0.36);
  return (
    <View style={{ width, height, backgroundColor: UMAR_ART.ground, padding: COVER_PAD, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: huge, lineHeight: sceneLine(huge), color: UMAR_ART.ink, textAlign: 'center', marginBottom: -huge * 0.5 }}>
        {FIRST_NAME}<Text style={{ fontFamily: UI_FONT, fontSize: huge * 0.22, color: UMAR_ART.mute }}>{` ${RADI}`}</Text>
      </Text>
      <Text style={{ fontFamily: UI_FONT, fontSize: 26, lineHeight: sceneLine(26), color: UMAR_ART.ink, textAlign: 'center' }}>{FATHER.join(' ')}</Text>
      <View style={{ width: 48, height: 2, backgroundColor: UMAR_ART.red, marginTop: 14, marginBottom: 14 }} />
      <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'center' }}>{SUBTITLE}</Text>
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
      <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right', paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>{`${UMAR_NAME} ${RADI}: نَسَبُهُ، وكُنْيَتُهُ، وصُحْبَتُهُ`}</Text>
    </View>
  );
  const card = onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${UMAR_NAME}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
  return sources ? <View style={{ gap: 6 }}>{card}<SourceLine sources={sourcesOf(umarSources())} palette={palette} /></View> : card;
}
