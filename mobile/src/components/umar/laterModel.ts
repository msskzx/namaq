import { once } from '@shared/once';
import type { SharedValue } from 'react-native-reanimated';
import { FOUR, LATER, LATER_AT, SPEECH_END, spread, TEN, type LaterKey } from '@shared/scenes/umar';
import { umarHadithPhrases, umarIsnad, umarTextWords } from '@shared/scenes/umarText';
import { centredOnRow, mix, on, onRow, pushOffset, sceneLine, type Box, type Frame, type Slots, type When } from './model';

export const isnad = once(() => ({ rashidun: umarIsnad('rashidun'), ashara: umarIsnad('ashara'), mahbub: umarIsnad('mahbub') }));
export const texts = once(() => ({ zuhri: umarTextWords('zuhri'), rashidun: umarTextWords('rashidun'), ashara: umarTextWords('ashara'), mahbub: umarTextWords('mahbub') }));
export const PREFIX = { zuhri: 'z', rashidun: 'r', ashara: 'a', mahbub: 'm' } as const;
export const counts = once(() => ({ zuhri: umarHadithPhrases(texts().zuhri), rashidun: umarHadithPhrases(texts().rashidun), ashara: umarHadithPhrases(texts().ashara), mahbub: umarHadithPhrases(texts().mahbub) }));
export const umarPhrase = (text: 'zuhri' | 'ashara' | 'mahbub') => `${PREFIX[text]}${texts()[text].find(word => word.umar)!.phrase}`;
export const umarKeys = once(() => ({ zuhri: umarPhrase('zuhri'), ashara: umarPhrase('ashara'), mahbub: umarPhrase('mahbub') }));
export type LaterPage = { key: LaterKey; title: readonly string[]; ref: string; narrator?: string };
export const PAGES: readonly LaterPage[] = LATER;
export const PAGE = Object.fromEntries(PAGES.map(page => [page.key, page])) as Record<LaterKey, LaterPage>;
export const VIRTUES = ['rashidun', 'ashara', 'mahbub'] as const;
export const REPORT_FROM = { rashidun: 'rB', ashara: 'aB', mahbub: 'mahbub' } as const;
export type Virtue = (typeof VIRTUES)[number];
export const RED_WORD: Record<Virtue, number> = { rashidun: 2, ashara: 2, mahbub: 1 };
export const TITLE_BREAK: Partial<Record<Virtue, number>> = { mahbub: PAGE.mahbub.title.indexOf('إِلَى') };
export const TEN_FLAT = TEN.flat();
export const NEVER = 1e9;
export const INK_BELOW = 1.05;
export const INK_ABOVE = 1.05;
export const LABEL_GAP = 10;
export const COMPACT = { film: 17, app: 22 };
export const NAME_PAD = 0.2;

export const LATER_KEYS = LATER.map(page => page.key);

export const phrases = (when: When, text: keyof ReturnType<typeof texts>, from: number, to: number) => {
  for (let k = 0; k < counts()[text]; k++) when[`${PREFIX[text]}${k}`] = spread(k, counts()[text], from, to);
};

export function laterFilm(when: When) {
  LATER.forEach((page, i) => {
    when[page.key] = LATER_AT[i][0];
    LATER_AT[i].forEach((time, j) => { when[`${page.key}T${j}`] = time; });
  });
  when.l0 = when.khalifa + 0.27;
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
  when.credit = SPEECH_END + 0.3;
  when.black = SPEECH_END + 1.8;
}

export function laterApp(when: When, step: (keys: string[]) => void) {
  step(['khalifa', 'khalifaT0']);
  step(['l0']);
  step(['khalifaT1']);
  step(['l1']);
  step(['l2']);
  const title = (key: LaterKey) => PAGE[key].title.forEach((_, j) => step(j ? [`${key}T${j}`] : [key, `${key}T0`]));
  const text = (name: keyof ReturnType<typeof texts>) => { for (let k = 0; k < counts()[name]; k++) step([`${PREFIX[name]}${k}`]); };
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
  step(['credit']);
  when.black = NEVER;
}

export const band = (f: Frame) => { 'worklet'; return f.bottom - f.top; };
export const areaW = (f: Frame) => { 'worklet'; return f.W - f.areaL - f.side; };
export const kTitle = (f: Frame) => { 'worklet'; return Math.min(f.film ? 60 : 76, areaW(f) / 4.8); };
export const person = (f: Frame) => { 'worklet'; return f.film ? 26 : Math.min(34, areaW(f) * 0.095); };

export const kGeom = (f: Frame) => {
  'worklet';
  const size = kTitle(f);
  const titleTop = centredOnRow(f, f.top + band(f) * 0.12 - sceneLine(size) / 2, sceneLine(size));
  const rows = [0.84, 0.62, 0.42].map(k => onRow(f, f.top + band(f) * k));
  return { size, titleTop, start: titleTop + sceneLine(size) / 2 + size * INK_BELOW, rows };
};

export const aGeom = (f: Frame) => {
  const lead = kTitle(f) * 0.62;
  const huge = Math.min(f.film ? 84 : 104, areaW(f) / 3.6);
  const leadTop = centredOnRow(f, f.top + band(f) * 0.1 - sceneLine(lead) / 2, sceneLine(lead));
  const firstTop = leadTop + sceneLine(lead) / 2 + band(f) * 0.22 - sceneLine(huge) / 2;
  return { lead, huge, leadTop, firstTop, step: huge * 1.2, zuhriTop: onRow(f, f.top + band(f) * 0.72), zuhri: f.film ? 22 : 27 };
};

export type LaterBoxes = {
  pieces: SharedValue<Box[]>; kRow: SharedValue<number>; labels: SharedValue<number[]>; amir: SharedValue<Box>; zuhri: SharedValue<Box>;
  titles: SharedValue<Box[]>; titleH: SharedValue<number>; ten: SharedValue<Box>; rows: SharedValue<number[]>; ashara: SharedValue<Box>; mahbub: SharedValue<Box>; mahbubTop: SharedValue<number>; mahbubBelow: SharedValue<number>;
  put: { pieces: Slots<Box>; labels: Slots<number>; titles: Slots<Box>; rows: Slots<number> };
};

export const vTitle = (f: Frame) => { 'worklet'; return f.film ? 34 : Math.min(46, areaW(f) / 7.5); };
export const vNames = (f: Frame) => { 'worklet'; return f.film ? 44 : 56; };
export const vSizes = (f: Frame) => {
  'worklet';
  if (f.film) return { rashidun: 18, ashara: 18, mahbub: 21 };
  const fits = Math.sqrt(areaW(f) * (f.bottom - f.top - 191)) / 19.4;
  return { rashidun: Math.min(23, fits), ashara: Math.min(23, fits), mahbub: Math.min(27, fits * 1.17) };
};

export const vGeom = (f: Frame, titleH: number) => {
  'worklet';
  const titleTop = centredOnRow(f, f.top - sceneLine(vTitle(f)) * 0.2, sceneLine(vTitle(f)));
  const below = titleTop + titleH;
  const rowH = sceneLine(vNames(f)) * 0.62;
  const room = f.bottom - 30 - below;
  return { titleTop, below, rowH, room, compactTop: below + 4 };
};

export const nameScales = (f: Frame, rows: number[], titleH: number) => {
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

export const namesPlace = (f: Frame, now: number, rows: number[], titleH: number) => {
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

export const khalifaBox = (f: Frame, boxes: LaterBoxes): Box => {
  'worklet';
  const box = boxes.pieces.get()[0];
  return { ...box, x: f.areaL + boxes.kRow.get() + box.x, y: kGeom(f).titleTop + box.y + box.h * 0.08 };
};

export const tenBox = (f: Frame, now: number, boxes: LaterBoxes, titleH: number): Box => {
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
    ['amir', boxes.amir.get(), khalifa],
    [f.umarKeys.zuhri, boxes.zuhri.get(), khalifa],
    ['rashidun', titles[0], virtues],
    ['rUmar', tenBox(f, now, boxes, titleH), virtues],
    ['ashara', titles[1], virtues],
    [f.umarKeys.ashara, boxes.ashara.get(), virtues],
    ['mahbub', titles[2], virtues],
    [f.umarKeys.mahbub, boxes.mahbub.get(), virtues],
  ];
  for (const [key, box, offset] of steps) {
    if (box.w <= 0) continue;
    const k = on(f, now, key, 0.7);
    x = mix(x, box.x, k);
    y = mix(y, box.y + box.h * 0.8 + offset, k);
    w = mix(w, box.w, k);
  }
  return { x, y, w };
}
