import { useRef, useState } from 'react';
import { View, type LayoutChangeEvent, type TextStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { AMIR_LINES, CREDIT, TEXT_FROM, KHALIFA_PERSONS, KHALIFA_PIECES, RADI, TEN, type LaterKey } from '@shared/scenes/umar';
import Preserved from '@/ui/Preserved';
import { MovingText, Text } from '@/ui/Text';
import { UI_FONT, UMAR_ART } from '@/lib/theme';
import { INK_ABOVE, isnad, LABEL_GAP, NAME_PAD, PAGE, PREFIX, RED_WORD, REPORT_FROM, texts, TITLE_BREAK, VIRTUES, aGeom, areaW, kGeom, nameScales, namesPlace, person, vGeom, vNames, vSizes, vTitle, type LaterBoxes, type Virtue } from './laterModel';
import { boxOf, Fade, HadithWords, LEAVE, mix, NO_BOX, on, past, PUSH, pushOffset, Ref, Rise, Word, type Box, type Frame, useSlots, sceneLine } from './parts';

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
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 2, backgroundColor: UMAR_ART.ink }, style]} />;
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
              if (k === words.length - 1) boxes.amir.set({ ...own, x: f.areaL + own.x, y: top + own.y });
            }}>
              <Reddens f={f} t={t} k={k} look={look}>{word}</Reddens>
            </View>
          </Rise>
        </View>
      );
    })}
  </>;
}

function Reddens({ f, t, k, look, children }: { f: Frame; t: SharedValue<number>; k: number; look: TextStyle; children: string }) {
  const colour = useAnimatedStyle(() => {
    const p = on(f, t.get(), 'sweep', 0.8);
    return { color: interpolateColor(Math.max(0, Math.min(1, p * AMIR_LINES[1].length - k)), [0, 1], [UMAR_ART.ink, UMAR_ART.red]) };
  });
  return <MovingText numberOfLines={1} style={{ ...look, textAlign: 'right' }} moving={colour}>{children}</MovingText>;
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
        <HadithWords words={texts().zuhri} prefix={PREFIX.zuhri} size={a.zuhri} t={t} f={f} umar={box => boxes.zuhri.set({ ...box, x: f.areaL + box.x, y: a.zuhriTop + box.y })} />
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
          {f.film || !isnad()[page] ? <Text style={look}>{PAGE[page].narrator}</Text>
            : <Preserved passage={isnad()[page]!} quran={UMAR_ART.mute} selectable={false} style={{ ...look, fontSize: look.fontSize - 3, lineHeight: look.lineHeight - 6 }} />}
        </View>
        <HadithWords words={texts()[page]} prefix={PREFIX[page]} size={vSizes(f)[page]} t={t} f={f} umar={umar ? setRaw : undefined} />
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
        {PAGE[page].title.flatMap((text, j) => [
          ...(j === TITLE_BREAK[page] ? [<View key="break" style={{ width: '100%', height: 0 }} />] : []),
          <Rise key={`${text}${j}`} t={t} f={f} when={`${page}T${j}`} onLayout={j === RED_WORD[page] ? event => { word.current = boxOf(event); put(); } : undefined}>
            <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size), color: j === RED_WORD[page] ? UMAR_ART.red : UMAR_ART.ink }}>{text}</Text>
          </Rise>,
        ])}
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

export function Black({ f, t }: { f: Frame; t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: on(f, t.get(), 'black', 1.2) }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, backgroundColor: UMAR_ART.ground }, style]} />;
}

