import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { AMIR_LINES, CREDIT, FOUR, holdEnd, KHALIFA_PERSONS, KHALIFA_PIECES, LATER, LATER_AT, RADI, SPEECH_END, spread, TEN, type LaterKey } from '@shared/scenes/umar';
import { umarHadithPhrases, umarTextWords } from '@shared/scenes/umarText';
import { Text } from '@/ui/Text';
import { markedLine } from '@/lib/fonts';
import { UI_FONT, UMAR_ART } from '@/lib/theme';
import { boxOf, Fade, HadithWords, mix, NO_BOX, on, past, PUSH, pushOffset, Ref, Rise, Word, type Box, type Frame, type When } from './parts';

const TEXTS = { zuhri: umarTextWords('zuhri'), rashidun: umarTextWords('rashidun'), ashara: umarTextWords('ashara'), mahbub: umarTextWords('mahbub') };
const PREFIX = { zuhri: 'z', rashidun: 'r', ashara: 'a', mahbub: 'm' } as const;
const PHRASES = { zuhri: umarHadithPhrases(TEXTS.zuhri), rashidun: umarHadithPhrases(TEXTS.rashidun), ashara: umarHadithPhrases(TEXTS.ashara), mahbub: umarHadithPhrases(TEXTS.mahbub) };
const MAHBUB_UMAR = `m${TEXTS.mahbub.find(word => word.umar)!.phrase}`;
const ZUHRI_UMAR = `z${TEXTS.zuhri.find(word => word.umar)!.phrase}`;
type LaterPage = { key: LaterKey; title: readonly string[]; ref: string; narrator?: string };
const PAGES: readonly LaterPage[] = LATER;
const PAGE = Object.fromEntries(PAGES.map(page => [page.key, page])) as Record<LaterKey, LaterPage>;
const TEN_FLAT = TEN.flat();
const NEVER = 1e9;
const HOLD_SETTLE = 0.5;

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
  when.rasul = when.khalifa + 0.05;
  when.l1 = when.khalifaT1 + 0.3;
  when.l2 = when.khalifaT1 + 0.55;
  when.sweep = when.amirT4;
  phrases(when, 'zuhri', when.amirT1, when.amirT4 + 0.3);
  TEN_FLAT.forEach((_, i) => { when[`q${i}`] = i < FOUR ? when.rashidun + 0.1 + 0.15 * i : when.ashara + 0.1 + 0.12 * (i - FOUR); });
  phrases(when, 'rashidun', when.rashidun + 0.75, when.ashara - 0.12);
  phrases(when, 'ashara', when.ashara + 0.85, when.mahbub - 0.12);
  phrases(when, 'mahbub', when.mahbub + 0.4, SPEECH_END - 0.2);
  when.credit = SPEECH_END + 0.3;
  when.markOut = SPEECH_END + 1.2;
  when.black = SPEECH_END + 1.8;
}

export function laterHolds(when: When) {
  phrases(when, 'rashidun', when.rashidun + 0.75, holdEnd(0) - HOLD_SETTLE);
  phrases(when, 'ashara', when.ashara + 0.85, holdEnd(1) - HOLD_SETTLE);
}

export function laterApp(when: When, step: (keys: string[]) => void) {
  step(['khalifa', 'khalifaT0', 'rasul']);
  step(['l0']);
  step(['khalifaT1']);
  step(['l1']);
  step(['l2']);
  const page = (key: LaterKey, text?: keyof typeof TEXTS, names?: readonly number[]) => {
    PAGE[key].title.forEach((_, j) => step(j ? [`${key}T${j}`] : [key, `${key}T0`]));
    if (key === 'amir') step(['sweep']);
    names?.forEach(i => step([`q${i}`]));
    if (text) for (let k = 0; k < PHRASES[text]; k++) step([`${PREFIX[text]}${k}`]);
  };
  page('amir', 'zuhri');
  page('rashidun', 'rashidun', TEN_FLAT.slice(0, FOUR).map((_, i) => i));
  page('ashara', 'ashara', TEN_FLAT.slice(FOUR).map((_, i) => i + FOUR));
  page('mahbub', 'mahbub');
  step(['credit']);
  step(['markOut']);
  when.black = NEVER;
}

export const kGeom = (f: Frame) => {
  'worklet';
  const titleTop = f.top - 0.35 * f.title;
  const below = titleTop + f.title * 1.95;
  const gap = f.film ? 58 : 84;
  return { titleTop, below, rows: [below + gap, below + gap * 2, below + gap * 3] };
};

const vTitle = (f: Frame) => f.title * 0.72;
const vGeom = (f: Frame) => {
  const titleTop = f.top - 0.35 * vTitle(f);
  const namesTop = titleTop + vTitle(f) * 1.95;
  return { titleTop, namesTop, four: namesTop + f.nameRow + 8, ten: namesTop + f.nameRow * TEN.length + 8 };
};

export type LaterBoxes = { pieces: SharedValue<Box[]>; kRow: SharedValue<number>; amir: SharedValue<Box>; zuhri: SharedValue<Box>; ten: SharedValue<Box>; tenRow: SharedValue<number>; mahbub: SharedValue<Box> };

export function useLaterBoxes(): LaterBoxes {
  return { pieces: useSharedValue<Box[]>([NO_BOX, NO_BOX, NO_BOX]), kRow: useSharedValue(0), amir: useSharedValue(NO_BOX), zuhri: useSharedValue(NO_BOX), ten: useSharedValue(NO_BOX), tenRow: useSharedValue(0), mahbub: useSharedValue(NO_BOX) };
}

const area = (f: Frame) => ({ left: f.areaL, width: f.W - f.areaL - f.side });
const narratorLook = (f: Frame) => ({ fontFamily: UI_FONT, fontSize: f.film ? 14 : 16, lineHeight: f.film ? 24 : 28, color: UMAR_ART.mute, textAlign: 'center' as const });

function DropLine({ f, t, boxes, index }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; index: number }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const g = kGeom(f);
    const box = boxes.pieces.get()[index];
    const reach = g.rows[index] - g.below - f.person * 0.55;
    const grow = on(f, now, `l${index}`, 0.35) * (1 - on(f, now, 'amir', 0.35));
    return { left: f.areaL + boxes.kRow.get() + box.x + box.w / 2 - 1, top: g.below, height: Math.max(0, reach * grow), opacity: box.w > 0 ? 1 : 0 };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 2, backgroundColor: index === 0 ? UMAR_ART.red : UMAR_ART.ink }, style]} />;
}

function Person({ f, t, boxes, index, when, children }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; index: number; when: string; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const g = kGeom(f);
    const box = boxes.pieces.get()[index];
    const shown = on(f, now, when, 0.4) * (1 - on(f, now, 'amir', 0.4));
    return { left: f.areaL + boxes.kRow.get() + box.x + box.w / 2 + 10, top: g.rows[index] - markedLine(f.person) / 2, opacity: shown };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, style]}>{children}</Animated.View>;
}

function Sweep({ f, t, size, top, box }: { f: Frame; t: SharedValue<number>; size: number; top: number; box: SharedValue<Box> }) {
  const [width, setWidth] = useState(0);
  const clip = useAnimatedStyle(() => ({ width: width * on(f, t.get(), 'sweep', 0.6) }));
  const words = (color: string) => AMIR_LINES[1].map((word, j) => (
    <Rise key={word} t={t} f={f} when={`amirT${AMIR_LINES[0].length + j}`}>
      <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: markedLine(size), color }}>{word}</Text>
    </Rise>
  ));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', ...area(f), top, alignItems: 'center' }}>
      <View onLayout={(event: LayoutChangeEvent) => { const own = boxOf(event); setWidth(own.w); box.set({ ...own, x: f.areaL + own.x, y: top + own.y }); }} style={{ direction: 'rtl', flexDirection: 'row', columnGap: size * 0.3 }}>
        {words(UMAR_ART.ink)}
        <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', right: 0, top: 0, bottom: 0, overflow: 'hidden' }, clip]}>
          <View style={{ position: 'absolute', right: 0, top: 0, width, direction: 'rtl', flexDirection: 'row', columnGap: size * 0.3 }}>{words(UMAR_ART.red)}</View>
        </Animated.View>
      </View>
    </View>
  );
}

export function Khalifa({ f, t, boxes, shown }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; shown: boolean }) {
  const g = kGeom(f);
  const container = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: on(f, now, 'khalifa', PUSH) * (1 - on(f, now, 'rashidun', PUSH)), transform: [{ translateY: pushOffset(f, now, 'khalifa', 'rashidun') }] };
  });
  const piece = (i: number) => (event: LayoutChangeEvent) => {
    const box = boxOf(event);
    const next = [...boxes.pieces.get()];
    next[i] = box;
    boxes.pieces.set(next);
  };
  const small = f.title * 0.8;
  const line2Top = g.titleTop + markedLine(small) * 0.62;
  const zuhriTop = line2Top + f.title * 1.95;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, container]} aria-hidden={!shown} accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}>
      <Fade t={t} f={f} to="amir" style={{ ...area(f), top: g.titleTop, alignItems: 'center' }}>
        <View onLayout={(event: LayoutChangeEvent) => boxes.kRow.set(event.nativeEvent.layout.x)} style={{ direction: 'rtl', flexDirection: 'row' }}>
          {KHALIFA_PIECES.map((text, i) => (
            <Rise key={text} t={t} f={f} when={i ? 'khalifaT1' : 'khalifaT0'} onLayout={piece(i)}>
              <Text style={{ fontFamily: UI_FONT, fontSize: f.title, lineHeight: markedLine(f.title), color: UMAR_ART.ink, marginLeft: i ? 0 : f.title * 0.3 }}>{text}</Text>
            </Rise>
          ))}
        </View>
      </Fade>
      {[0, 1, 2].map(i => <DropLine key={i} f={f} t={t} boxes={boxes} index={i} />)}
      <Person f={f} t={t} boxes={boxes} index={0} when="l0">
        <Text style={{ fontFamily: UI_FONT, fontSize: f.person, lineHeight: markedLine(f.person), color: UMAR_ART.ink }}>
          {KHALIFA_PERSONS.umar}<Text style={{ fontFamily: UI_FONT, fontSize: f.person * 0.55, color: UMAR_ART.ink }}>{` ${RADI}`}</Text>
        </Text>
      </Person>
      <Person f={f} t={t} boxes={boxes} index={1} when="l1">
        <Text style={{ fontFamily: UI_FONT, fontSize: f.person, lineHeight: markedLine(f.person), color: UMAR_ART.ink }}>{KHALIFA_PERSONS.abuBakr}</Text>
        <Text style={{ fontFamily: UI_FONT, fontSize: f.film ? 13 : 15, lineHeight: f.film ? 22 : 26, color: UMAR_ART.mute, marginTop: -f.person * 0.5 }}>{KHALIFA_PERSONS.abuBakrRadi}</Text>
      </Person>
      <Fade t={t} f={f} from="amir" style={{ ...area(f), top: g.titleTop, alignItems: 'center' }}>
        <View style={{ direction: 'rtl', flexDirection: 'row', columnGap: small * 0.3 }}>
          {AMIR_LINES[0].map((word, j) => (
            <Rise key={word} t={t} f={f} when={`amirT${j}`}>
              <Text style={{ fontFamily: UI_FONT, fontSize: small, lineHeight: markedLine(small), color: UMAR_ART.ink }}>{word}</Text>
            </Rise>
          ))}
        </View>
      </Fade>
      <Sweep f={f} t={t} size={f.title} top={line2Top} box={boxes.amir} />
      <View pointerEvents="none" style={{ position: 'absolute', ...area(f), top: zuhriTop }}>
        <HadithWords words={TEXTS.zuhri} prefix={PREFIX.zuhri} size={f.later.zuhri} t={t} f={f} umar={box => boxes.zuhri.set({ ...box, x: f.areaL + box.x, y: zuhriTop + box.y })} />
      </View>
      <Ref f={f} t={t} text={PAGE.khalifa.ref} from="khalifa" />
    </Animated.View>
  );
}

export function RasulMove({ f, t, boxes, from }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; from: SharedValue<{ right: number; cy: number }> }) {
  return (
    <Word text={KHALIFA_PERSONS.rasul} size={f.person} color={UMAR_ART.ink} f={f} t={t} place={(w, now) => {
      'worklet';
      const g = kGeom(f);
      const start = from.get();
      const box = boxes.pieces.get()[2];
      const p = on(f, now, 'rasul', 0.6);
      const x = mix(start.right, f.areaL + boxes.kRow.get() + box.x + box.w / 2 + 10 + w, p);
      const y = mix(start.cy, g.rows[2], p);
      return { x, y, s: mix(f.title / f.person, 1, p), o: (past(f, now, 'khalifa') ? 1 : 0) * (1 - on(f, now, 'amir', 0.4)), red: 0 };
    }} />
  );
}

function NameRows({ f, t, boxes, top }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; top: number }) {
  let index = 0;
  return <>
    {TEN.map((row, r) => (
      <View key={r} pointerEvents="none" style={{ position: 'absolute', ...area(f), top: top + r * f.nameRow, height: f.nameRow, alignItems: 'center', justifyContent: 'center' }}>
        <View onLayout={r === 0 ? (event: LayoutChangeEvent) => boxes.tenRow.set(event.nativeEvent.layout.x) : undefined} style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center' }}>
          {row.map((name, j) => {
            const i = index++;
            const umar = r === 0 && j === 1;
            return (
              <Rise key={name} t={t} f={f} when={`q${i}`} dim="mahbub" rise={8}
                onLayout={umar ? event => { const box = boxOf(event); boxes.ten.set({ ...box, x: f.areaL + box.x, y: top + box.y, w: box.w - f.nameSize * 1.2 - 1 }); } : undefined}>
                <View style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center' }}>
                  {j ? <View style={{ width: 1, height: f.nameSize * 1.1, backgroundColor: UMAR_ART.mute, marginHorizontal: f.nameSize * 0.6 }} /> : <View style={{ width: f.nameSize * 0.6 }} />}
                  <Text style={{ fontFamily: UI_FONT, fontSize: f.nameSize, lineHeight: markedLine(f.nameSize), color: umar ? UMAR_ART.ink : UMAR_ART.mute }}>{name}</Text>
                </View>
              </Rise>
            );
          })}
        </View>
      </View>
    ))}
  </>;
}

function Report({ f, t, page, top, until, umar }: { f: Frame; t: SharedValue<number>; page: 'rashidun' | 'ashara' | 'mahbub'; top: number; until?: LaterKey; umar?: (box: Box) => void }) {
  const look = narratorLook(f);
  return (
    <Fade t={t} f={f} from={page} to={until} style={{ ...area(f), top }}>
      <Text numberOfLines={1} style={look}>{PAGE[page].narrator}</Text>
      <HadithWords words={TEXTS[page]} prefix={PREFIX[page]} size={f.later[page]} t={t} f={f} umar={umar ? box => umar({ ...box, x: f.areaL + box.x, y: top + look.lineHeight + box.y }) : undefined} />
    </Fade>
  );
}

export function Virtues({ f, t, boxes, shown }: { f: Frame; t: SharedValue<number>; boxes: LaterBoxes; shown: boolean }) {
  const g = vGeom(f);
  const size = vTitle(f);
  const container = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: on(f, now, 'rashidun', PUSH), transform: [{ translateY: pushOffset(f, now, 'rashidun') }] };
  });
  const keys = ['rashidun', 'ashara', 'mahbub'] as const;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, container]} aria-hidden={!shown} accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}>
      {keys.map((key, k) => (
        <Fade key={key} t={t} f={f} from={key} to={keys[k + 1]} style={{ ...area(f), top: g.titleTop, alignItems: 'center' }}>
          <View style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.3 }}>
            {PAGE[key].title.map((word, j) => (
              <Rise key={`${word}${j}`} t={t} f={f} when={`${key}T${j}`}>
                <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: markedLine(size), color: UMAR_ART.ink }}>{word}</Text>
              </Rise>
            ))}
          </View>
        </Fade>
      ))}
      <NameRows f={f} t={t} boxes={boxes} top={g.namesTop} />
      <Report f={f} t={t} page="rashidun" top={g.four} until="ashara" />
      <Report f={f} t={t} page="ashara" top={g.ten} until="mahbub" />
      <Report f={f} t={t} page="mahbub" top={g.ten} umar={box => boxes.mahbub.set(box)} />
      {keys.map((key, k) => <Ref key={key} f={f} t={t} text={PAGE[key].ref} from={key} to={keys[k + 1]} />)}
      <Fade t={t} f={f} from="credit" style={{ left: f.areaL, right: f.side, top: f.bottom - 40 }}>
        <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 20, color: UMAR_ART.mute, textAlign: 'right' }}>{CREDIT}</Text>
      </Fade>
    </Animated.View>
  );
}

export function Black({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: on(f, t.get(), 'black', 1.2) }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, backgroundColor: UMAR_ART.ground }, style]} />;
}

const khalifaBox = (f: Frame, boxes: LaterBoxes): Box => {
  'worklet';
  const box = boxes.pieces.get()[0];
  return { ...box, x: f.areaL + boxes.kRow.get() + box.x, y: kGeom(f).titleTop + box.y };
};

export function laterMark(f: Frame, now: number, boxes: LaterBoxes, x: number, y: number, w: number) {
  'worklet';
  const steps: [string, Box, number][] = [
    ['khalifa', khalifaBox(f, boxes), pushOffset(f, now, 'khalifa', 'rashidun')],
    ['amir', boxes.amir.get(), pushOffset(f, now, 'khalifa', 'rashidun')],
    [ZUHRI_UMAR, boxes.zuhri.get(), pushOffset(f, now, 'khalifa', 'rashidun')],
    ['q1', { ...boxes.ten.get(), x: boxes.ten.get().x + boxes.tenRow.get() }, pushOffset(f, now, 'rashidun')],
    [MAHBUB_UMAR, boxes.mahbub.get(), pushOffset(f, now, 'rashidun')],
  ];
  for (const [key, box, offset] of steps) {
    if (box.w <= 0) continue;
    const k = on(f, now, key, 0.7);
    x = mix(x, box.x, k);
    y = mix(y, box.y + box.h * 0.8 + offset, k);
    w = mix(w, box.w, k);
  }
  return { x, y, w, fade: 1 - on(f, now, 'markOut', 0.8) };
}
