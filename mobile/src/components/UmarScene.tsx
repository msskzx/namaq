import { useMemo, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useReducedMotion, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { KUNYA_LABEL, MEETS, NARRATOR, NASAB_LABEL, PICTURE_LEAD, PROPHET_NASAB, RADI, RECORDING_START, SIYAR_PAGES, siyarBooks, TITLE, UMAR_KEY, UMAR_NAME, UMAR_PAGES, UMAR_REFS } from '@shared/scenes/umar';
import Preserved from '@/ui/Preserved';
import { at, boxOf, Fade, GridLines, FAINT, LEAVE, HadithWords, mix, NO_BOX, on, PUSH, pushOffset, Ref, REVEAL, Rise, RISE, Word, type Box, type Frame, sceneLine } from './umar/parts';
import { appTimes, companionIsnad, ENTER, FILM_END, companion, LAST_PROPHET, MEETS_LINE, MEETS_ROW, MOVE, NAMES, ROOTS_ROW, SALLA, SHRUNK, SMALL_LINE, STEP_PX, UMAR_ROW, bigY, markAt, colsAt, frameOf, junctionY, meetsSize, meetsTall, pageEnd, pageOf, prophetY, rowY, settleOf, shrunkX, shrunkY, stretch, zoomY } from './umar/sceneModel';
import { CoverLand, Land } from './umar/Land';
import { useFrames } from '@/lib/hooks/useFrames';
import { Black, Khalifa, useLaterBoxes, Virtues } from './umar/later';
import { type LaterBoxes } from './umar/laterModel';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import { StandardButton } from '@/ui/IconButton';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import SceneCover from './scenes/SceneCover';
import SwipeHint, { useSwiped } from './scenes/SwipeHint';
import { useSceneSize } from './scenes/SceneFrame';
import SceneWay from './scenes/SceneWay';
import { umarPageLinks } from '@shared/scenes/links';
import { useSceneHeight } from './scenes/sceneHeight';
import type { QuizSource } from '@shared/quiz/sources';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { dark, ForcePalette, PAGE_GUTTER, UI_FONT, UMAR_ART, type Palette } from '@/lib/theme';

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
    const m = markAt(f, t.get(), { kunyaW: kunyaW.get(), adawi: adawi.get(), sahib: sahib.get(), umar: umar.get(), later });
    return { display: m.shown ? 'flex' : 'none', left: m.x, top: m.y, width: m.w, height: m.h };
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

function Companion({ f, t, umar, flow, lifted, sahib }: { f: Frame; t: SharedValue<number>; umar: SharedValue<Box>; flow: SharedValue<{ x: number; y: number }>; lifted: SharedValue<number>;
  sahib: SharedValue<Box> }) {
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
          <Rise key={word} t={t} f={f} when={`t${i}`} onLayout={i ? undefined : event => sahib.set(boxOf(event))}>
            <Text style={{ fontFamily: UI_FONT, fontSize: word === TITLE[TITLE.length - 1] ? f.title * SALLA : f.title, lineHeight: sceneLine(f.title), color: i ? UMAR_ART.ink : UMAR_ART.red }}>{word}</Text>
          </Rise>
        ))}
      </View>
      <Rise t={t} f={f} when="narrator" rise={0}>
        {f.film ? <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'center' }}>{NARRATOR}</Text>
          : <Preserved passage={companionIsnad()!} quran={UMAR_ART.mute} selectable={false} style={{ fontFamily: UI_FONT, fontSize: 13, lineHeight: 22, color: UMAR_ART.mute, textAlign: 'center' }} />}
      </Rise>
      <View onLayout={(event: LayoutChangeEvent) => flow.set({ x: event.nativeEvent.layout.x, y: event.nativeEvent.layout.y })}>
        <HadithWords words={companion()} prefix="h" size={f.text} t={t} f={f} umar={box => umar.set(box)} />
      </View>
    </View>
    </View>
  );
}

function Stage({ f, t, life, page, later, grid }: { f: Frame; t: SharedValue<number>; life: SharedValue<number>; page: number; later: LaterBoxes; grid: boolean }) {
  const sahib = useSharedValue<Box>(NO_BOX);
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
  const third = page === 3;
  const umarBox = useDerivedValue(() => {
    const box = umar.get();
    const q = on(f, t.get(), 'companion', PUSH);
    const place = flow.get();
    return { ...box, x: f.areaL + place.x + box.x, y: companionTop(f) + lifted.get() + place.y + box.y + (1 - q) * f.H * 0.3 - on(f, t.get(), 'khalifa', PUSH) * f.H * 0.3 };
  });
  const sahibBox = useDerivedValue(() => {
    const box = sahib.get();
    const q = on(f, t.get(), 'companion', PUSH);
    return { ...box, x: f.areaL + flowLeft(f) + box.x, y: companionTop(f) + lifted.get() + box.y + (1 - q) * f.H * 0.3 - on(f, t.get(), 'khalifa', PUSH) * f.H * 0.3 };
  });
  return (
    <View style={{ width: f.W, height: f.H, backgroundColor: UMAR_ART.ground, overflow: 'hidden', direction: 'ltr' }}>
      <Land f={f} t={t} life={life} page={page} />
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
        <Companion f={f} t={t} umar={umar} flow={flow} lifted={lifted} sahib={sahib} />
        <Ref f={f} t={t} text={UMAR_REFS.companion} from="companion" />
      </Animated.View>
      <Khalifa f={f} t={t} boxes={later} shown={page === 4 || page === 5} />
      <Virtues f={f} t={t} boxes={later} shown={page >= 6} />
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
  const { width, height: screen } = useSceneSize();
  const [height, setHeight] = useState(screen);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const focused = useIsFocused();
  const life = useSharedValue(0);
  const [page, setPage] = useState(0);
  const later = useLaterBoxes();
  const began = useSharedValue(-1);
  useFrames(frame => {
    if (began.get() < 0) began.set(frame.timestamp);
    life.set((frame.timestamp - began.get()) / 1000);
  }, (filming || !quick) && focused);
  const f = useMemo(() => frameOf(width, height, filming, insets.top, insets.bottom, quick), [width, height, filming, insets.top, insets.bottom, quick]);
  const t = useDerivedValue(() => {
    const raw = filming ? Math.min(FILM_END, RECORDING_START + PICTURE_LEAD + life.get()) : Math.min(f.end, Math.max(0, scroll.get()) / STEP_PX);
    return quick ? pageEnd(f, pageOf(f, raw)) : raw;
  });
  useAnimatedReaction(() => pageOf(f, t.get()), (now, before) => { if (now !== before) scheduleOnRN(setPage, now); });
  const steps = useMemo(() => Array.from({ length: appTimes().end + 1 }, (_, k) => k * STEP_PX), []);
  const leave = useSceneLeave();
  const swiped = useSwiped(scroll);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: UMAR_ART.ground }} accessibilityLabel={`${UMAR_NAME}: ${UMAR_PAGES[page].name}`}
        onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} scrollEnabled={!filming}
          snapToOffsets={steps} snapToEnd={false} decelerationRate="fast">
          <Stage f={f} t={t} life={life} page={page} later={later} grid={grid === '1'} />
          <View style={{ height: appTimes().end * STEP_PX }} />
        </Animated.ScrollView>
        {filming ? null : <SwipeHint swiped={swiped} />}
        {filming ? null : (
          <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center' }}>
            <StandardButton kind="back" label="رجوع" tone="ink" onPress={leave} />
            <View style={{ flex: 1 }} />
            <SceneWay links={umarPageLinks(page)} />
          </View>
        )}
      </View>
    </ForcePalette>
  );
}

export const umarSources = (): QuizSource[] => [
  ...siyarBooks([...SIYAR_PAGES.kunya, ...SIYAR_PAGES.khalifa, ...SIYAR_PAGES.nasab]).map(book => ({ ...book, author: 'الذهبي' })),
  { book: 'الطبقات الكبرى', author: 'ابن سعد', at: '٣/٢٤٥' },
  { book: 'صحيح البخاري', author: 'البخاري', at: '٣٦٦٢، ٣٦٨٥' },
  { book: 'سنن الترمذي', author: 'الترمذي', at: '٢٦٧٦، ٣٧٤٨' },
];

const COVER_PAD = 16;
const SUBTITLE = 'القُرَشِيُّ العَدَوِيُّ · أَبُو حَفْصٍ · صَاحِبُ رَسُولِ اللهِ ﷺ';
const [FIRST_NAME, ...FATHER] = UMAR_NAME.split(' ');

function UmarCover({ width, height }: { width: number; height: number }) {
  const huge = width * 0.34;
  const [tall, setTall] = useState(0);
  const room = height - COVER_PAD * 2;
  const shrink = tall > room ? room / tall : 1;
  return (
    <View style={{ width, height, backgroundColor: UMAR_ART.ground, padding: COVER_PAD, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <CoverLand width={width} />
      <View onLayout={event => setTall(event.nativeEvent.layout.height)} style={{ width: '100%', alignItems: 'center', flexShrink: 0, transform: [{ scale: shrink }] }}>
        <Text style={{ fontFamily: UI_FONT, fontSize: huge, lineHeight: sceneLine(huge), color: UMAR_ART.ink, textAlign: 'center', marginBottom: -huge * 0.5 }}>
          {FIRST_NAME}<Text style={{ fontFamily: UI_FONT, fontSize: huge * 0.22, color: UMAR_ART.mute }}>{` ${RADI}`}</Text>
        </Text>
        <Text style={{ fontFamily: UI_FONT, fontSize: 26, lineHeight: sceneLine(26), color: UMAR_ART.ink, textAlign: 'center' }}>{FATHER.join(' ')}</Text>
        <View style={{ width: 48, height: 2, backgroundColor: UMAR_ART.red, marginTop: 14, marginBottom: 14 }} />
        <Text style={{ fontFamily: UI_FONT, fontSize: 14, lineHeight: 24, color: UMAR_ART.mute, textAlign: 'center' }}>{SUBTITLE}</Text>
      </View>
    </View>
  );
}

export function UmarCard({ palette, width, onPress, bleed = false }: { palette: Palette; width: number; onPress?: () => void; bleed?: boolean }) {
  const inside = useInsideCard();
  const box = useSceneHeight(width);
  const cover = <UmarCover width={width} height={box} />;
  const shown = <SceneCover id={UMAR_KEY} width={width} opens={!!onPress} picture={{ drawing: cover, ground: UMAR_ART.ground }}>{cover}</SceneCover>;
  const body = (
    <View style={{ gap: 10 }}>
      {bleed ? (inside ? shown : <Card palette={palette} pad={0} clip bleed>{shown}</Card>) : <View style={{ alignSelf: 'center' }}><Card palette={palette} pad={0} clip>{shown}</Card></View>}
      <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right', paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>{`${UMAR_NAME} ${RADI}: نَسَبُهُ، وكُنْيَتُهُ، وصُحْبَتُهُ`}</Text>
    </View>
  );
  return onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${UMAR_NAME}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
}
