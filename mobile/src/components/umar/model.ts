import { WORD_REVEAL } from '@shared/scenes/umar';

export type When = Record<string, number>;
export type Frame = { umarKeys: Record<'zuhri' | 'ashara' | 'mahbub', string>; W: number; H: number; top: number; bottom: number; side: number; spineX: number; colRight: number; colTop: number; colBottom: number; colMid: number;
  rowH: number; colW: number; kMax: number; big: number; umarBig: number; text: number; title: number; line: number; small: number; bigRight: number; pSpine: number; pRight: number;
  areaL: number; areaR: number; mid: number; person: number; nameSize: number; nameRow: number; later: Record<'zuhri' | 'rashidun' | 'ashara' | 'mahbub', number>;
  grid: Grid; quick: boolean; film: boolean; when: When; end: number };
export type Grid = { left: number; right: number; top: number; bottom: number; cols: number; gutter: number; colW: number; row: number; rows: number };
export type Placed = { x: number; y: number; s: number; o: number; red: number };
export type Box = { x: number; y: number; w: number; h: number };

export const NO_BOX: Box = { x: 0, y: 0, w: 0, h: 0 };
export const GRID_COLS = 6;
const MODULE = 28;

export const gridOf = (W: number, left: number, right: number, top: number, bottom: number): Grid => {
  const gutter = Math.round(Math.max(8, W * 0.03));
  const rows = Math.max(1, Math.round((bottom - top) / MODULE));
  return { left, right, top, bottom, cols: GRID_COLS, gutter, colW: (W - left - right - (GRID_COLS - 1) * gutter) / GRID_COLS, row: (bottom - top) / rows, rows };
};
export const onRow = (f: Frame, y: number) => { 'worklet'; const g = f.grid; return g.top + Math.round((y - g.top) / g.row) * g.row; };
export const centredOnRow = (f: Frame, top: number, tall: number) => { 'worklet'; return onRow(f, top + tall / 2) - tall / 2; };

export const REVEAL = WORD_REVEAL;
export const RISE = 18;
export const FAINT = 0.3;
export const PUSH = 0.6;
export const LEAVE = 0.2;
export const APP_SPAN = 0.65;

export const ease = (x: number) => { 'worklet'; const c = Math.max(0, Math.min(1, x)); return c < 0.5 ? 8 * c ** 4 : 1 - (-2 * c + 2) ** 4 / 2; };
export const LEAVING = 0.3;
export const leaving = (f: Frame, now: number, key: string) => { 'worklet'; return f.quick ? (now >= f.when[key] ? 1 : 0) : ease((now - f.when[key]) / LEAVING); };
export const after = (t: number, at: number, span: number, quick: boolean) => { 'worklet'; return quick ? (t >= at ? 1 : 0) : ease((t - at) / span); };
export const at = (f: Frame, now: number, time: number, seconds: number) => { 'worklet'; return after(now, time, f.film ? seconds : APP_SPAN, f.quick); };
export const on = (f: Frame, now: number, key: string, seconds: number) => { 'worklet'; return at(f, now, f.when[key], seconds); };
export const mix = (a: number, b: number, k: number) => { 'worklet'; return a + (b - a) * k; };
export const past = (f: Frame, now: number, key: string) => { 'worklet'; return now >= f.when[key]; };
export const pushOffset = (f: Frame, now: number, into: string, out?: string) => {
  'worklet';
  return (1 - on(f, now, into, PUSH)) * f.H * 0.3 - (out ? on(f, now, out, PUSH) * f.H * 0.3 : 0);
};
export function sceneLine(size: number) {
  'worklet';
  return Math.ceil(size * 2.4);
}

export type Slots<T> = (i: number, value: T) => void;
