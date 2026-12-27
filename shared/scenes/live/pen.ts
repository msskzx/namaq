export type Rgb = readonly [number, number, number];
export type Tint = 'none' | 'withered' | 'dusk' | 'storm' | 'ink';
export type Moment = { grown: number; length: number; clock: number; wind: number };
export type Pen = {
  layer: (name: string, alpha?: number, dx?: number, dy?: number, tint?: Tint) => void;
  within: (cx: number, cy: number, sx: number, sy: number, skew: number, paint: () => void) => void;
  turned: (cx: number, cy: number, angle: number, size: number, paint: () => void) => void;
  clipped: (points: readonly number[], paint: () => void) => void;
  shape: (points: readonly number[], colour: Rgb, alpha: number) => void;
  ring: (cx: number, cy: number, rx: number, ry: number, width: number, colour: Rgb, alpha: number) => void;
  glow: (cx: number, cy: number, radius: number, colours: readonly Rgb[], alphas: readonly number[], stops: readonly number[]) => void;
  shade: (top: number, height: number, from: Rgb, to: Rgb, alphaFrom: number, alphaTo: number) => void;
  dot: (x: number, y: number, radius: number, colour: Rgb, alpha: number) => void;
  streaks: (ends: readonly number[], width: number, colour: Rgb, alpha: number) => void;
};
export type Frame = (pen: Pen, moment: Moment) => void;

export const WIDTH = 1080;
export const HEIGHT = 1920;

export function clamp(v: number, a = 0, b = 1) {
  'worklet';
  return v < a ? a : v > b ? b : v;
}
export function lerp(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}
export function ease(v: number) {
  'worklet';
  const t = v < 0 ? 0 : v > 1 ? 1 : v;
  return t * t * (3 - 2 * t);
}

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = ((s | 0) + 1831565813) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dimmed(pen: Pen, colour: Rgb, strength: number) {
  'worklet';
  pen.shade(0, 594, colour, colour, 0.72 * strength, 0.56 * strength);
  pen.shade(594, 270, colour, colour, 0.56 * strength, 0.24 * strength);
  pen.shade(864, 216, colour, colour, 0.24 * strength, 0);
  pen.shade(1450, 470, colour, colour, 0, 0.5 * strength);
}

export function ridge(x0: number, x1: number, base: number, amp: number, seed: number, step = 26): number[] {
  const random = seeded(seed), points: number[] = [];
  const phase = [random() * 9, random() * 9, random() * 9, random() * 9];
  for (let x = x0; x <= x1 + step; x += step * (0.55 + random() * 0.9)) {
    const u = x * 4e-3;
    const y = Math.sin(u * 1.1 + phase[0]) * 0.42 + Math.sin(u * 2.7 + phase[1]) * 0.26 + Math.sin(u * 6.1 + phase[2]) * 0.16 + (random() - 0.5) * 0.34;
    points.push(x, base - amp * (y * 0.5 + 0.5));
  }
  return points;
}

type Matrix = number[];
const times = (a: Matrix, b: Matrix): Matrix => Array.from({ length: 9 }, (_, i) => [0, 1, 2].reduce((sum, k) => sum + a[Math.floor(i / 3) * 3 + k] * b[k * 3 + (i % 3)], 0));
const blend = (k: number, full: Matrix): Matrix => [1, 0, 0, 0, 1, 0, 0, 0, 1].map((same, i) => same + (full[i] - same) * k);
const SEPIA = [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131];
const GREY = [0.213, 0.715, 0.072, 0.213, 0.715, 0.072, 0.213, 0.715, 0.072];
const graded = (sepia: number, saturate: number, brightness: number): number[] => {
  const m = times(blend(1 - saturate, GREY), blend(sepia, SEPIA)).map(v => v * brightness);
  return [m[0], m[1], m[2], 0, 0, m[3], m[4], m[5], 0, 0, m[6], m[7], m[8], 0, 0, 0, 0, 0, 1, 0];
};
export const TINTS: Record<Exclude<Tint, 'none'>, { filter: string; matrix: number[] }> = {
  withered: { filter: 'sepia(.75) saturate(.62) brightness(.7)', matrix: graded(0.75, 0.62, 0.7) },
  dusk: { filter: 'saturate(.6) brightness(.34)', matrix: graded(0, 0.6, 0.34) },
  storm: { filter: 'sepia(.4) saturate(.7) brightness(.46)', matrix: graded(0.4, 0.7, 0.46) },
  ink: { filter: 'saturate(.4) brightness(.07)', matrix: graded(0, 0.4, 0.07) },
};
