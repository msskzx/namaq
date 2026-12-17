import { useRef, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { AMIR_LINES, CREDIT, FOUR, TEXT_FROM, KHALIFA_PERSONS, KHALIFA_PIECES, LATER, LATER_AT, RADI, SPEECH_END, spread, TEN, type LaterKey } from '@shared/scenes/umar';
import { umarHadithPhrases, umarIsnad, umarTextWords } from '@shared/scenes/umarText';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import { UI_FONT, UMAR_ART } from '@/lib/theme';
import { boxOf, Fade, HadithWords, LEAVE, mix, NO_BOX, on, past, PUSH, pushOffset, Ref, Rise, Word, type Box, type Frame, type Slots, type When, useSlots, sceneLine } from './parts';

const ISNAD = { rashidun: umarIsnad('rashidun'), ashara: umarIsnad('ashara'), mahbub: umarIsnad('mahbub') };
const TEXTS = { zuhri: umarTextWords('zuhri'), rashidun: umarTextWords('rashidun'), ashara: umarTextWords('ashara'), mahbub: umarTextWords('mahbub') };
const PREFIX = { zuhri: 'z', rashidun: 'r', ashara: 'a', mahbub: 'm' } as const;
const PHRASES = { zuhri: umarHadithPhrases(TEXTS.zuhri), rashidun: umarHadithPhrases(TEXTS.rashidun), ashara: umarHadithPhrases(TEXTS.ashara), mahbub: umarHadithPhrases(TEXTS.mahbub) };
const umarPhrase = (text: 'zuhri' | 'ashara' | 'mahbub') => `${PREFIX[text]}${TEXTS[text].find(word => word.umar)!.phrase}`;
const ZUHRI_UMAR = umarPhrase('zuhri');
const ASHARA_UMAR = umarPhrase('ashara');
const MAHBUB_UMAR = umarPhrase('mahbub');
type LaterPage = { key: LaterKey; title: readonly string[]; ref: string; narrator?: string };
const PAGES: readonly LaterPage[] = LATER;
const PAGE = Object.fromEntries(PAGES.map(page => [page.key, page])) as Record<LaterKey, LaterPage>;
const VIRTUES = ['rashidun', 'ashara', 'mahbub'] as const;
const REPORT_FROM = { rashidun: 'rB', ashara: 'aB', mahbub: 'mahbub' } as const;
type Virtue = (typeof VIRTUES)[number];
const RED_WORD: Record<Virtue, number> = { rashidun: 2, ashara: 2, mahbub: 1 };
const TEN_FLAT = TEN.flat();
const NEVER = 1e9;
const INK_BELOW = 1.05;
const INK_ABOVE = 1.05;
const LABEL_GAP = 10;
const COMPACT = { film: 17, app: 22 };
const NAME_PAD = 0.2;

export const LATER_KEYS = LATER.map(page => page.key);

const phrases = (when: When, text: keyof typeof TEXTS, from: number, to: number) => {
  for (let k = 0; k < PHRASES[text]; k++) when[`${PREFIX[text]}${k}`] = spread(k, PHRASES[text], from, to);
};

export function laterFilm(when: When) {
  LATER.forEach((page, i) => {
    when[page.key] = LATER_AT[i][0];
    LATER_AT[i].forEach((time, j) => { when[`${page.key}T${j}`] = time; });
  });
  when.l0 = when.khalifa + 0.27;
  when.rasul = when.khalifa + 0.2;
  when.l1 = when.khalifaT1 + 0.3;
  when.l2 = when.khalifaT1 + 0.55;
  when.sweep = when.amirT4;
  phrases(when, 'zuhri', when.amirT1, when.amirT4 + 0.3);
  TEN_FLAT.forEach((_, i) => { when[`q${i}`] = i < FOUR ? when.rashidun + 0.1 + 0.15 * i : when.ashara + 0.1 + 0.12 * (i - FOUR); });
  when.rUmar = when.rashidunT2 + 0.35;
  when.rB = when.rashidunT1 + 0.3;
  when.aB = when.asharaT1 + 0.35;
  phrases(when, 'rashidun', when.rB + 0.3, when.ashara - 0.12);
  phrases(when, 'ashara', when.aB + 0.3, when.mahbub - 0.12);
  phrases(when, 'mahbub', when.mahbub + 0.4, SPEECH_END - 0.2);
  when[`${MAHBUB_UMAR}x`] = when[MAHBUB_UMAR] + 0.7;
  when.credit = SPEECH_END + 0.3;
  when.markOut = SPEECH_END + 1.2;
  when.black = SPEECH_END + 1.8;
}

export function laterApp(when: When, step: (keys: string[]) => void) {
  step(['khalifa', 'khalifaT0', 'rasul']);
  step(['l0']);
  step(['khalifaT1']);
  step(['l1']);
  step(['l2']);
  const title = (key: LaterKey) => PAGE[key].title.forEach((_, j) => step(j ? [`${key}T${j}`] : [key, `${key}T0`]));
  const text = (name: keyof typeof TEXTS) => { for (let k = 0; k < PHRASES[name]; k++) step([`${PREFIX[name]}${k}`]); };
  title('amir');
  step(['sweep']);
  text('zuhri');
  title('rashidun');
  for (let i = 0; i < FOUR; i++) step(i === 1 ? ['q1', 'rUmar'] : [`q${i}`]);
  step(['rB']);
  text('rashidun');
  title('ashara');
  for (let i = FOUR; i < TEN_FLAT.length; i++) step([`q${i}`]);
  step(['aB']);
  text('ashara');
  title('mahbub');
  text('mahbub');
  when[`${MAHBUB_UMAR}x`] = when[MAHBUB_UMAR] + 0.65;
  step(['credit']);
  step(['markOut']);
  when.black = NEVER;
}

const band = (f: Frame) => { 'worklet'; return f.bottom - f.top; };
const areaW = (f: Frame) => { 'worklet'; return f.W - f.areaL - f.side; };
const kTitle = (f: Frame) => { 'worklet'; return Math.min(f.film ? 60 : 76, areaW(f) / 4.8); };
const person = (f: Frame) => { 'worklet'; return f.film ? 26 : 34; };

export const kGeom = (f: Frame) => {
  'worklet';
  const size = kTitle(f);
  const titleTop = f.top + band(f) * 0.12 - sceneLine(size) / 2;
  const rows = [0.42, 0.56, 0.84].map(k => f.top + band(f) * k);
  return { size, titleTop, start: titleTop + sceneLine(size) / 2 + size * INK_BELOW, rows };
};

const aGeom = (f: Frame) => {
  const lead = kTitle(f) * 0.62;
  const huge = Math.min(f.film ? 84 : 104, areaW(f) / 3.6);
  const leadTop = f.top + band(f) * 0.1 - sceneLine(lead) / 2;
  const firstTop = f.top + band(f) * 0.32 - sceneLine(huge) / 2;
  return { lead, huge, leadTop, firstTop, step: huge * 1.2, zuhriTop: f.top + band(f) * 0.72, zuhri: f.film ? 22 : 27 };
};

export type LaterBoxes = {
  pieces: SharedValue<Box[]>; kRow: SharedValue<number>; labels: SharedValue<number[]>; amir: SharedValue<Box>; zuhri: SharedValue<Box>;
  titles: SharedValue<Box[]>; titleH: SharedValue<number>; ten: SharedValue<Box>; rows: SharedValue<number[]>; ashara: SharedValue<Box>; mahbub: SharedValue<Box>; mahbubTop: SharedValue<number>; mahbubBelow: SharedValue<number>;
  put: { pieces: Slots<Box>; labels: Slots<number>; titles: Slots<Box>; rows: Slots<number> };
};

export function useLaterBoxes(): LaterBoxes {
  const pieces = useSharedValue<Box[]>([NO_BOX, NO_BOX, NO_BOX]);
  const labels = useSharedValue([0, 0, 0]);
  const titles = useSharedValue<Box[]>([NO_BOX, NO_BOX, NO_BOX]);
  const rows = useSharedValue([0, 0, 0]);
  const put = { pieces: useSlots(pieces), labels: useSlots(labels), titles: useSlots(titles), rows: useSlots(rows) };
  return {
    pieces, kRow: useSharedValue(0), labels, amir: useSharedValue(NO_BOX), zuhri: useSharedValue(NO_BOX), titles, titleH: useSharedValue(0), ten: useSharedValue(NO_BOX), rows,
    ashara: useSharedValue(NO_BOX), mahbub: useSharedValue(NO_BOX), mahbubTop: useSharedValue(0), mahbubBelow: useSharedValue(0), put,
  };
}

const area = (f: Frame) => ({ left: f.areaL, width: f.W - f.areaL - f.side });
const narratorLook = (f: Frame) => ({ fontFamily: UI_FONT, fontSize: f.film ? 14 : 16, lineHeight: f.film ? 24 : 28, color: UMAR_ART.mute, textAlign: 'center' as const });

const pieceX = (f: Frame, boxes: LaterBoxes, i: number) => {
  'worklet';
  const box = boxes.pieces.get()[i];
  return f.areaL + boxes.kRow.get() + box.x + box.w / 2;
};

const labelLeft = (f: Frame, boxes: LaterBoxes, i: number, w: number) => {
  'worklet';
  let left = Math.max(f.areaL, Math.min(f.W - f.side - w, pieceX(f, boxes, i) - w / 2));
  if (i < 2) left = Math.max(left, pieceX(f, boxes, i + 1) + LABEL_GAP);
  return left;
};

function DropLine({ f, t, boxes, index }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; index: number }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const g = kGeom(f);
    const reach = g.rows[index] - person(f) * INK_ABOVE - g.start;
    const grow = on(f, now, `l${index}`, 0.35) * (1 - on(f, now, 'amir', 0.35));
    return { left: pieceX(f, boxes, index) - 1, top: g.start, height: Math.max(0, reach * grow), opacity: boxes.pieces.get()[index].w > 0 ? 1 : 0 };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 2, backgroundColor: index === 0 ? UMAR_ART.red : UMAR_ART.ink }, style]} />;
}

function Person({ f, t, boxes, index, when, children }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; index: number; when: string; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const g = kGeom(f);
    const w = boxes.labels.get()[index];
    const shown = on(f, now, when, 0.4) * (1 - on(f, now, 'amir', 0.4));
    return { left: labelLeft(f, boxes, index, w), top: g.rows[index] - sceneLine(person(f)) / 2, opacity: w > 0 ? shown : 0 };
  });
  const measured = (event: LayoutChangeEvent) => {
    boxes.put.labels(index, event.nativeEvent.layout.width);
  };
  return <Animated.View pointerEvents="none" onLayout={measured} style={[{ position: 'absolute', alignItems: 'center' }, style]}>{children}</Animated.View>;
}

function Sweep({ f, t, boxes }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes }) {
  const g = aGeom(f);
  const [widths, setWidths] = useState([0, 0]);
  const words = AMIR_LINES[1];
  return <>
    {words.map((word, k) => {
      const top = g.firstTop + k * g.step;
      const look = { fontFamily: UI_FONT, fontSize: g.huge, lineHeight: sceneLine(g.huge) };
      return (
        <View key={word} pointerEvents="none" style={{ position: 'absolute', ...area(f), top, alignItems: 'center' }}>
          <Rise t={t} f={f} when={`amirT${AMIR_LINES[0].length + k}`}>
            <View onLayout={(event: LayoutChangeEvent) => {
              const own = boxOf(event);
              setWidths(before => before.map((w, j) => (j === k ? own.w : w)));
              if (k === words.length - 1) boxes.amir.set({ ...own, x: f.areaL + own.x, y: top + own.y });
            }}>
              <Text numberOfLines={1} style={{ ...look, color: UMAR_ART.ink, textAlign: 'right' }}>{word}</Text>
              <SweepClip f={f} t={t} k={k} width={widths[k]} reach={g.huge}>
                <Text numberOfLines={1} style={{ ...look, color: UMAR_ART.red, textAlign: 'right' }}>{word}</Text>
              </SweepClip>
            </View>
          </Rise>
        </View>
      );
    })}
  </>;
}

function SweepClip({ f, t, k, width, reach, children }: { f: Frame; t: SharedValue<number>; k: number; width: number; reach: number; children: React.ReactNode }) {
  const clip = useAnimatedStyle(() => {
    const p = on(f, t.get(), 'sweep', 0.8);
    return { width: (width + reach) * Math.max(0, Math.min(1, p * AMIR_LINES[1].length - k)) };
  });
  return (
    <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', right: -reach, top: -reach, bottom: -reach, overflow: 'hidden' }, clip]}>
      <View style={{ position: 'absolute', right: reach, top: reach, width: width + reach }}>{children}</View>
    </Animated.View>
  );
}

export function Khalifa({ f, t, boxes, shown }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; shown: boolean }) {
  const g = kGeom(f);
  const a = aGeom(f);
  const size = person(f);
  const container = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: on(f, now, 'khalifa', PUSH) ** 2 * (1 - on(f, now, 'rashidun', LEAVE)), transform: [{ translateY: pushOffset(f, now, 'khalifa', 'rashidun') }] };
  });
  const piece = (i: number) => (event: LayoutChangeEvent) => {
    boxes.put.pieces(i, boxOf(event));
  };
  const [abuBakr, siddiq] = [KHALIFA_PERSONS.abuBakr.slice(0, KHALIFA_PERSONS.abuBakr.lastIndexOf(' ')), KHALIFA_PERSONS.abuBakr.slice(KHALIFA_PERSONS.abuBakr.lastIndexOf(' ') + 1)];
  const name = { fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size), color: UMAR_ART.ink, textAlign: 'center' as const };
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, container]} aria-hidden={!shown} accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}>
      <Fade t={t} f={f} to="amir" style={{ ...area(f), top: g.titleTop, alignItems: 'center' }}>
        <View onLayout={(event: LayoutChangeEvent) => boxes.kRow.set(event.nativeEvent.layout.x)} style={{ direction: 'rtl', flexDirection: 'row' }}>
          {KHALIFA_PIECES.map((text, i) => [
            i === 1 ? <View key="gap" style={{ width: g.size * 0.3 }} /> : null,
            <Rise key={text} t={t} f={f} when={i ? 'khalifaT1' : 'khalifaT0'} onLayout={piece(i)}>
              <Text style={{ fontFamily: UI_FONT, fontSize: g.size, lineHeight: sceneLine(g.size), color: i ? UMAR_ART.ink : UMAR_ART.red }}>{text}</Text>
            </Rise>,
          ])}
        </View>
      </Fade>
      {[0, 1, 2].map(i => <DropLine key={i} f={f} t={t} boxes={boxes} index={i} />)}
      <Person f={f} t={t} boxes={boxes} index={0} when="l0">
        <Text style={{ ...name, color: UMAR_ART.red }}>{KHALIFA_PERSONS.umar}<Text style={{ fontFamily: UI_FONT, fontSize: size * 0.55, color: UMAR_ART.mute }}>{` ${RADI}`}</Text></Text>
      </Person>
      <Person f={f} t={t} boxes={boxes} index={1} when="l1">
        <Text style={name}>{abuBakr}</Text>
        <Text style={{ ...name, marginTop: -size * 1.1 }}>{siddiq}</Text>
        <Text style={{ fontFamily: UI_FONT, fontSize: size * 0.5, lineHeight: sceneLine(size * 0.5), color: UMAR_ART.mute, marginTop: -size * 0.6 }}>{KHALIFA_PERSONS.abuBakrRadi}</Text>
      </Person>
      <Fade t={t} f={f} from="amir" style={{ ...area(f), top: a.leadTop, alignItems: 'center' }}>
        <View style={{ direction: 'rtl', flexDirection: 'row', columnGap: a.lead * 0.3 }}>
          {AMIR_LINES[0].map((word, j) => (
            <Rise key={word} t={t} f={f} when={`amirT${j}`}>
              <Text style={{ fontFamily: UI_FONT, fontSize: a.lead, lineHeight: sceneLine(a.lead), color: UMAR_ART.ink }}>{word}</Text>
            </Rise>
          ))}
        </View>
      </Fade>
      <Sweep f={f} t={t} boxes={boxes} />
      <View pointerEvents="none" style={{ position: 'absolute', ...area(f), top: a.zuhriTop }}>
        <HadithWords words={TEXTS.zuhri} prefix={PREFIX.zuhri} size={a.zuhri} t={t} f={f} umar={box => boxes.zuhri.set({ ...box, x: f.areaL + box.x, y: a.zuhriTop + box.y })} />
      </View>
      <Ref f={f} t={t} text={PAGE.khalifa.ref} from="khalifa" />
    </Animated.View>
  );
}

export function RasulMove({ f, t, boxes, from }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; from: SharedValue<{ right: number; cy: number; size: number }> }) {
  return (
    <Word text={KHALIFA_PERSONS.rasul} size={person(f)} color={UMAR_ART.ink} f={f} t={t} place={(w, now) => {
      'worklet';
      const g = kGeom(f);
      const start = from.get();
      const p = on(f, now, 'rasul', 0.6);
      const x = mix(start.right, labelLeft(f, boxes, 2, w) + w, p);
      const y = mix(start.cy, g.rows[2], p);
      return { x, y, s: mix(start.size / person(f), 1, p), o: (past(f, now, 'khalifa') ? 1 : 0) * (1 - on(f, now, 'amir', 0.4)), red: 0 };
    }} />
  );
}

const vTitle = (f: Frame) => { 'worklet'; return f.film ? 34 : Math.min(46, areaW(f) / 7.5); };
const vNames = (f: Frame) => { 'worklet'; return f.film ? 44 : 56; };
const vSizes = (f: Frame) => { 'worklet'; return f.film ? { rashidun: 18, ashara: 18, mahbub: 21 } : { rashidun: 23, ashara: 23, mahbub: 27 }; };

const vGeom = (f: Frame, titleH: number) => {
  'worklet';
  const titleTop = f.top - sceneLine(vTitle(f)) * 0.2;
  const below = titleTop + titleH;
  const rowH = sceneLine(vNames(f)) * 0.62;
  const room = f.bottom - 30 - below;
  return { titleTop, below, rowH, room, compactTop: below + 4 };
};

const nameScales = (f: Frame, rows: number[], titleH: number) => {
  'worklet';
  const g = vGeom(f, titleH);
  const width = areaW(f);
  const widest = (from: number, to: number) => { 'worklet'; let w = 0; for (let r = from; r < to; r++) w = Math.max(w, rows[r] ?? 0); return w; };
  const four = widest(0, 1);
  const ten = widest(0, TEN.length);
  const fitFour = four > 0 ? Math.min(width / four, (g.room * 0.5) / g.rowH) : 1;
  const fitTen = ten > 0 ? Math.min(width / ten, (g.room * 0.7) / (g.rowH * TEN.length)) : 1;
  const compact = (f.film ? COMPACT.film : COMPACT.app) / vNames(f);
  return { g, fitFour, fitTen, cFour: Math.min(fitFour, compact), cTen: Math.min(fitTen, compact) };
};

const namesPlace = (f: Frame, now: number, rows: number[], titleH: number) => {
  'worklet';
  const { g, fitFour, fitTen, cFour, cTen } = nameScales(f, rows, titleH);
  const topFour = g.below + (g.room - g.rowH * fitFour) / 2;
  const topTen = g.below + (g.room - g.rowH * TEN.length * fitTen) / 2;
  const b6 = on(f, now, 'rB', 0.6);
  const p7 = on(f, now, 'ashara', 0.6);
  const b7 = on(f, now, 'aB', 0.6);
  const s = mix(mix(mix(fitFour, cFour, b6), fitTen, p7), cTen, b7);
  const top = mix(mix(mix(topFour, g.compactTop, b6), topTen, p7), g.compactTop, b7);
  return { s, top };
};

function NameRows({ f, t, boxes, titleH }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; titleH: SharedValue<number> }) {
  const size = vNames(f);
  const rowH = sceneLine(size) * 0.62;
  const block = useAnimatedStyle(() => {
    const p = namesPlace(f, t.get(), boxes.rows.get(), titleH.get());
    return { top: p.top - ((1 - p.s) * rowH * TEN.length) / 2, opacity: 1 - on(f, t.get(), 'mahbub', 0.5), transform: [{ scale: p.s }] };
  });
  const lead = useRef([0, 0]);
  const umarAt = (j: number, box: Box) => {
    lead.current[j] = box.w;
    const [first, own] = lead.current;
    if (first > 0 && own > 0) boxes.ten.set({ x: -(first + own) + size * NAME_PAD, y: box.y, w: own - size * 0.6 - 1 - 2 * size * NAME_PAD, h: box.h });
  };
  let index = 0;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: f.areaL, width: areaW(f), height: rowH * TEN.length }, block]}>
      {TEN.map((row, r) => (
        <View key={r} style={{ position: 'absolute', left: -areaW(f), right: -areaW(f), top: r * rowH + (rowH - sceneLine(size)) / 2, height: sceneLine(size), alignItems: 'center', justifyContent: 'center' }}>
          <View onLayout={(event: LayoutChangeEvent) => boxes.put.rows(r, event.nativeEvent.layout.width)} style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center' }}>
            {row.map((name, j) => {
              const i = index++;
              const umar = r === 0 && j === 1;
              return (
                <Rise key={name} t={t} f={f} when={`q${i}`} rise={8} onLayout={r === 0 && j < 2 ? event => umarAt(j, boxOf(event)) : undefined}>
                  <View style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center' }}>
                    {j ? <View style={{ width: 1, height: size * 1.1, backgroundColor: UMAR_ART.mute, marginHorizontal: size * 0.3 }} /> : null}
                    <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size), paddingHorizontal: size * NAME_PAD, color: umar ? UMAR_ART.red : UMAR_ART.mute }}>{name}</Text>
                  </View>
                </Rise>
              );
            })}
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

function Report({ f, t, page, top, room, until, umar, placed }: { f: Frame; t: SharedValue<number>; page: Virtue; top: number; room: number; until?: LaterKey; umar?: SharedValue<Box>;
  placed?: SharedValue<number> }) {
  const look = narratorLook(f);
  const [height, setHeight] = useState(0);
  const [raw, setRaw] = useState<Box | null>(null);
  const [said, setSaid] = useState(look.lineHeight);
  const pad = Math.max(0, Math.min((room - height) / 2, look.lineHeight));
  if (umar && raw) umar.set({ ...raw, x: f.areaL + raw.x, y: top + pad + said + raw.y });
  if (placed && placed.get() !== top + pad) placed.set(top + pad);
  return (
    <Fade t={t} f={f} from={REPORT_FROM[page]} to={until} style={{ ...area(f), top: top + pad }}>
      <View onLayout={(event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height)}>
        <View onLayout={(event: LayoutChangeEvent) => setSaid(event.nativeEvent.layout.height)}>
          {f.film || !ISNAD[page] ? <Text style={look}>{PAGE[page].narrator}</Text>
            : <Preserved passage={ISNAD[page]} quran={UMAR_ART.mute} selectable={false} style={{ ...look, fontSize: look.fontSize - 3, lineHeight: look.lineHeight - 6 }} />}
        </View>
        <HadithWords words={TEXTS[page]} prefix={PREFIX[page]} size={vSizes(f)[page]} t={t} f={f} umar={umar ? setRaw : undefined} />
      </View>
    </Fade>
  );
}

function VirtueTitle({ f, t, page, next, index, boxes, onHeight }: { f: Frame; t: SharedValue<number>; page: Virtue; next?: Virtue; index: number; boxes: LaterBoxes; onHeight: (h: number) => void }) {
  const size = vTitle(f);
  const g = vGeom(f, 0);
  const row = useRef({ x: 0, y: 0 });
  const word = useRef<Box | null>(null);
  const put = () => {
    const box = word.current;
    if (box) boxes.put.titles(index, { ...box, x: f.areaL + row.current.x + box.x, y: g.titleTop + row.current.y + box.y });
  };
  return (
    <Fade t={t} f={f} from={page} to={next} style={{ ...area(f), top: g.titleTop, alignItems: 'center' }}>
      <View onLayout={(event: LayoutChangeEvent) => { const own = boxOf(event); row.current = { x: own.x, y: own.y }; onHeight(own.h); put(); }}
        style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.3, rowGap: -size * 0.9 }}>
        {PAGE[page].title.map((text, j) => (
          <Rise key={`${text}${j}`} t={t} f={f} when={`${page}T${j}`} onLayout={j === RED_WORD[page] ? event => { word.current = boxOf(event); put(); } : undefined}>
            <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size), color: j === RED_WORD[page] ? UMAR_ART.red : UMAR_ART.ink }}>{text}</Text>
          </Rise>
        ))}
      </View>
    </Fade>
  );
}

export function Virtues({ f, t, boxes, shown }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; shown: boolean }) {
  const [titleHs, setTitleHs] = useState([0, 0, 0]);
  const titleH = boxes.titleH;
  const container = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: on(f, now, 'rashidun', PUSH) ** 2, transform: [{ translateY: pushOffset(f, now, 'rashidun') }] };
  });
  const tallest = Math.max(titleHs[0], titleHs[1]);
  if (titleH.get() !== tallest) titleH.set(tallest);
  const g = vGeom(f, tallest);
  const gM = vGeom(f, titleHs[2]);
  if (boxes.mahbubBelow.get() !== gM.below) boxes.mahbubBelow.set(gM.below);
  const rows = boxes.rows.get();
  const { cFour, cTen } = nameScales(f, rows, tallest);
  const fourTop = g.compactTop + g.rowH * cFour + 8;
  const tenTop = g.compactTop + g.rowH * TEN.length * cTen + 8;
  const end = f.bottom - 26;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, container]} aria-hidden={!shown} accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}>
      {VIRTUES.map((page, k) => (
        <VirtueTitle key={page} f={f} t={t} page={page} next={VIRTUES[k + 1]} index={k} boxes={boxes}
          onHeight={h => setTitleHs(before => (before[k] === h ? before : before.map((v, j) => (j === k ? h : v))))} />
      ))}
      <NameRows f={f} t={t} boxes={boxes} titleH={titleH} />
      <Report f={f} t={t} page="rashidun" top={fourTop} room={end - fourTop} until="ashara" />
      <Report f={f} t={t} page="ashara" top={tenTop} room={end - tenTop} until="mahbub" umar={boxes.ashara} />
      <Report f={f} t={t} page="mahbub" top={gM.below + 8} room={f.bottom - (f.film ? 66 : 46) - gM.below - 8} umar={boxes.mahbub} placed={boxes.mahbubTop} />
      {VIRTUES.map((page, k) => <Ref key={page} f={f} t={t} text={PAGE[page].ref} from={page} to={VIRTUES[k + 1]} />)}
      <Fade t={t} f={f} from="credit" style={{ left: f.areaL, right: f.side, top: f.bottom - (f.film ? 60 : 40) }}>
        <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 20, color: UMAR_ART.mute, textAlign: 'right' }}>{TEXT_FROM}</Text>
        {f.film ? <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 20, color: UMAR_ART.mute, textAlign: 'right' }}>{CREDIT}</Text> : null}
      </Fade>
    </Animated.View>
  );
}

export function UmarMove({ f, t, boxes }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes }) {
  return (
    <Word text={TEN[0][1]} size={vNames(f)} color={UMAR_ART.red} f={f} t={t} place={(w, now) => {
      'worklet';
      const titleH = boxes.titleH.get();
      const from = tenBox(f, now, boxes, titleH);
      const to = boxes.mahbub.get();
      const below = boxes.mahbubBelow.get();
      const gap = Math.max(0, boxes.mahbubTop.get() - below);
      const big = Math.max(from.h / sceneLine(vNames(f)), Math.min(1, gap / (vNames(f) * 1.6)));
      const grow = on(f, now, 'mahbub', 0.6);
      const p = on(f, now, MAHBUB_UMAR, 0.7);
      const cx = f.areaL + areaW(f) / 2;
      const right = mix(mix(from.x + from.w, cx + (w * big) / 2, grow), to.x + to.w, p);
      const y = mix(mix(from.y + from.h / 2, below + gap / 2, grow), to.y + to.h / 2, p) + pushOffset(f, now, 'rashidun');
      const s = mix(mix(from.h / sceneLine(vNames(f)), big, grow), vSizes(f).mahbub / vNames(f), p);
      const shown = past(f, now, 'mahbub') && to.w > 0 ? 1 - on(f, now, `${MAHBUB_UMAR}x`, 0.2) : 0;
      return { x: right, y, s, o: shown, red: 0 };
    }} />
  );
}

export function Black({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: on(f, t.get(), 'black', 1.2) }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, backgroundColor: UMAR_ART.ground }, style]} />;
}

const khalifaBox = (f: Frame, boxes: LaterBoxes): Box => {
  'worklet';
  const box = boxes.pieces.get()[0];
  return { ...box, x: f.areaL + boxes.kRow.get() + box.x, y: kGeom(f).titleTop + box.y + box.h * 0.08 };
};

const tenBox = (f: Frame, now: number, boxes: LaterBoxes, titleH: number): Box => {
  'worklet';
  const p = namesPlace(f, now, boxes.rows.get(), titleH);
  const box = boxes.ten.get();
  const row = boxes.rows.get()[0];
  const cx = f.areaL + areaW(f) / 2;
  const left = cx + row / 2 + box.x;
  const lift = (sceneLine(vNames(f)) * 0.62 - sceneLine(vNames(f))) / 2;
  return { x: cx + (left - cx) * p.s, y: p.top + (box.y + lift) * p.s, w: box.w * p.s, h: box.h * p.s };
};

export function laterMark(f: Frame, now: number, boxes: LaterBoxes, x: number, y: number, w: number) {
  'worklet';
  const titleH = boxes.titleH.get();
  const khalifa = pushOffset(f, now, 'khalifa', 'rashidun');
  const virtues = pushOffset(f, now, 'rashidun');
  const titles = boxes.titles.get();
  const steps: [string, Box, number][] = [
    ['khalifa', khalifaBox(f, boxes), khalifa],
    ['amir', boxes.zuhri.get(), khalifa],
    [ZUHRI_UMAR, boxes.zuhri.get(), khalifa],
    ['rashidunT2', titles[0], virtues],
    ['rUmar', tenBox(f, now, boxes, titleH), virtues],
    ['asharaT2', titles[1], virtues],
    [ASHARA_UMAR, boxes.ashara.get(), virtues],
    ['mahbubT1', titles[2], virtues],
    [MAHBUB_UMAR, boxes.mahbub.get(), virtues],
  ];
  let seen = 1;
  for (const [key, box, offset] of steps) {
    if (box.w <= 0) continue;
    const k = on(f, now, key, 0.7);
    seen *= Math.max(0, Math.abs(2 * k - 1) * 2 - 1);
    x = mix(x, box.x, k);
    y = mix(y, box.y + box.h * 0.8 + offset, k);
    w = mix(w, box.w, k);
  }
  const between = Math.max(0, on(f, now, 'amir', 0.3) - on(f, now, ZUHRI_UMAR, 0.3)) + Math.max(0, on(f, now, 'rashidun', 0.3) - on(f, now, 'rashidunT2', 0.3));
  return { x, y, w, fade: seen * (1 - between) * (1 - on(f, now, 'markOut', 0.8)) };
}
