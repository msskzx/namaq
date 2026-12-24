import { once } from '@shared/once';
import { FILM_AT, MEETS, MEETS_AT, NARRATOR_AT, nasab, phraseAt, PROPHET_NASAB, PROPHET_STAGGER, ROOTS, SCENE_END, spokenAt, TITLE } from '@shared/scenes/umar';
import { umarHadithPhrases, umarHadithWords, umarIsnad } from '@shared/scenes/umarText';
import { gridOf, mix, on, PUSH, REVEAL, sceneLine, type Box, type Frame, type When } from './model';
import { laterApp, laterFilm, LATER_KEYS, laterMark, umarKeys, type LaterBoxes } from './laterModel';

export const NAMES = nasab();
export const companion = once(umarHadithWords);
export const companionIsnad = once(() => umarIsnad('companion'));
const phraseCount = once(() => umarHadithPhrases(companion()));
export const LAST_NAME = NAMES.length - 1;
export const LAST_PROPHET = PROPHET_NASAB.length - 1;
export const ROOTS_ROW = NAMES.findIndex(name => name.text === ROOTS);
export const MEETS_ROW = NAMES.findIndex(name => name.text === MEETS_AT);
export const TITLE_AT = TITLE.map(word => spokenAt(word, FILM_AT.companion));
export const PAGE_KEYS = ['family', 'kunya', 'companion', ...LATER_KEYS];
export const MOVE = 0.45;
export const SHRUNK = 0.5;
export const SMALL_LINE = 0.42;
export const UMAR_ROW = 2;
export const ROW_PITCH = 1.8;
export const STEP_PX = 64;
export const SALLA = 0.6;
export const APP_STAGGER = 0.05;
export const ENTER = 0.25;

export function filmWhen(): When {
  const when: When = { ...FILM_AT, narrator: NARRATOR_AT, nEnd: NAMES[LAST_NAME].at + 0.5 };
  NAMES.forEach((name, i) => { when[`n${i}`] = name.at; if (name.son) when[`s${i}`] = name.son[1]; });
  when.kSettle = when[`n${MEETS_ROW + 1}`];
  PROPHET_NASAB.forEach((_, k) => { when[`p${k}`] = when.kSettle + k * PROPHET_STAGGER; });
  when.pEnd = when[`p${LAST_PROPHET}`] + PROPHET_STAGGER;
  TITLE_AT.forEach((at, i) => { when[`t${i}`] = at; });
  for (let k = 0; k < phraseCount(); k++) when[`h${k}`] = phraseAt(k, phraseCount());
  laterFilm(when);
  return when;
}

export function appWhen(): { when: When; end: number } {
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
  for (let k = 0; k < phraseCount(); k++) { put([`h${k}`]); step++; }
  laterApp(when, keys => { put(keys); step++; });
  return { when, end: step - 1 };
}

const filmTimes = once(filmWhen);
export const FILM_END = SCENE_END;
export const appTimes = once(appWhen);

export const rowY = (f: Frame, i: number) => { 'worklet'; return i === 0 ? f.colBottom - (UMAR_ROW * f.rowH) / 2 : f.colBottom - UMAR_ROW * f.rowH - (i - 0.5) * f.rowH; };
export const prophetY = (f: Frame, j: number) => { 'worklet'; return rowY(f, j + 1); };
export const clampY = (f: Frame, y: number) => { 'worklet'; return Math.max(f.top + f.line, Math.min(f.bottom - f.line, y)); };
export const settleOf = (i: number) => { 'worklet'; return i === MEETS_ROW ? 'kSettle' : i < LAST_NAME ? `n${i + 1}` : 'nEnd'; };
export const settledRows = (f: Frame, now: number) => { 'worklet'; let rows = 0; for (let i = 0; i < NAMES.length; i++) rows += on(f, now, settleOf(i), MOVE) * (i === 0 ? UMAR_ROW : 1); return rows; };
export const MEETS_LINE = 0.62;
export const meetsSize = (f: Frame) => { 'worklet'; return f.film ? 15 : 18; };
export const meetsTall = (f: Frame) => { 'worklet'; return sceneLine(meetsSize(f)) * MEETS_LINE * MEETS.length; };
export const BIG_ROOM = 1.9;
export const kCap = (f: Frame) => { 'worklet'; return (f.colBottom - f.top - f.big * BIG_ROOM - meetsTall(f) - 12) / (f.colBottom - rowY(f, MEETS_ROW)); };
export const stretch = (f: Frame, now: number) => {
  'worklet';
  const k = Math.min(f.kMax, (LAST_NAME + UMAR_ROW) / Math.max(1, settledRows(f, now)));
  return mix(k, Math.min(k, kCap(f)), on(f, now, 'p0', MOVE));
};
export const zoomY = (f: Frame, y: number, k: number) => { 'worklet'; return f.colBottom - k * (f.colBottom - y); };
export const colsAt = (f: Frame, k: number) => { 'worklet'; const colW = f.colW * k; return { bigRight: f.colRight - colW - 14, pSpine: f.colRight - colW - 10, pRight: f.colRight - colW - 18 }; };
export const junctionY = (f: Frame, k: number) => { 'worklet'; return zoomY(f, rowY(f, MEETS_ROW), k); };
export const bigY = (f: Frame, index: number, k: number, now: number) => {
  'worklet';
  const own = clampY(f, zoomY(f, rowY(f, index), k));
  if (index <= MEETS_ROW) return own;
  const clear = Math.max(f.top + f.big * 0.95, (f.top + junctionY(f, k) - meetsTall(f) - 6) / 2);
  return mix(own, clear, on(f, now, 'p0', REVEAL));
};
export const shrunkX = (f: Frame, x: number, k: number) => { 'worklet'; return mix(x, f.spineX + SHRUNK * (x - f.spineX), k); };
export const shrunkY = (f: Frame, y: number, k: number) => { 'worklet'; return mix(y, f.colMid + SHRUNK * (y - f.colMid), k); };
export const pageOf = (f: Frame, t: number) => { 'worklet'; let page = 0; for (let i = 0; i < PAGE_KEYS.length; i++) if (t >= f.when[PAGE_KEYS[i]]) page = i + 1; return page; };
export const pageEnd = (f: Frame, page: number) => { 'worklet'; return page < PAGE_KEYS.length ? f.when[PAGE_KEYS[page]] - 0.001 : f.end; };

export function frameOf(W: number, H: number, film: boolean, insetTop: number, insetBottom: number, quick: boolean): Frame {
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
    text: film ? 20 : Math.min(25, Math.sqrt((W - 20 - side) * (bottom - top - 150)) / 19.5), title: film ? 36 : Math.min(52, (W - 20 - side) / 7.6), line: sceneLine(big), small, bigRight, pSpine, pRight,
    areaL: grid.left, areaR, mid: snap((top + bottom) / 2), person: film ? 20 : 26, nameSize: film ? 16 : 20, nameRow: film ? 30 : 40,
    later: film ? { zuhri: 20, rashidun: 15, ashara: 16, mahbub: 18 } : { zuhri: 22, rashidun: 20, ashara: 20, mahbub: 22 }, grid, quick, film, umarKeys: umarKeys(), when: film ? filmTimes() : appTimes().when, end: film ? FILM_END : appTimes().end };
}

export const LINE = 2;
export type MarkInput = { kunyaW: number; adawi: number; sahib: Box; umar: Box; later: LaterBoxes };

export const markAt = (f: Frame, now: number, input: MarkInput) => {
  'worklet';
  const shown = now >= f.when[settleOf(0)];
  const tall = settledRows(f, now) * f.rowH * stretch(f, now);
  const family = on(f, now, 'family', 0.6);
  const toAdawi = on(f, now, 'adawi', 0.6);
  const kunya = on(f, now, 'kunya', 0.45);
  const toSahib = on(f, now, 't0', 0.6);
  const travel = on(f, now, 'h0', 0.7);
  const push = on(f, now, 'companion', PUSH);
  let x = f.spineX - LINE, w = LINE, h = tall * mix(1, SHRUNK, family);
  let y = shrunkY(f, f.colBottom - tall, family);
  const c = (f.areaL + f.areaR) / 2;
  const aw = input.adawi;
  const fold = Math.min(1, toAdawi * 2);
  const open = Math.max(0, toAdawi * 2 - 1);
  y = mix(y, f.mid + f.big * 0.95 + f.big * 0.72, toAdawi); h = mix(h, LINE, fold); x = mix(x, c - aw / 2, toAdawi); w = mix(w, Math.max(LINE, aw), open);
  const kw = input.kunyaW;
  y = mix(y, f.mid + f.big * 0.72, kunya); x = mix(x, c - kw / 2, kunya); w = mix(w, kw, kunya);
  const s = input.sahib;
  if (s.w > 0) { x = mix(x, s.x, toSahib); y = mix(y, s.y + s.h * 0.8, toSahib); w = mix(w, s.w, toSahib); }
  y -= push * f.H * 0.3 * (1 - toSahib);
  const box = input.umar;
  if (box.w > 0) { x = mix(x, box.x, travel); y = mix(y, box.y + box.h * 0.8, travel); w = mix(w, box.w, travel); }
  const next = laterMark(f, now, input.later, x, y, w);
  return { shown, x: next.x, y: next.y, w: Math.max(LINE, next.w), h: Math.max(LINE, h) };
};
