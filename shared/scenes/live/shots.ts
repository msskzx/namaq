import { dimmed, ease, type Frame, type Rgb } from './pen';

export type Shot = { frame: Frame; sheets: readonly string[]; length: number; picture: number; begin: number; below?: boolean };

export const startsOf = (lengths: readonly number[]) => lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0));

export const overPages = (picture: number, frame: Frame, sheets: readonly string[], lengths: readonly number[]): Shot[] =>
  startsOf(lengths).map((begin, i) => ({ frame, sheets, length: lengths[i], picture, begin }));

export const clearOfWords = ({ y }: { y: number }) => y < 120 || y > 700;

export const shaded = (shots: readonly Shot[], colour: Rgb, strength: number): Shot[] => shots.map(({ frame, ...shot }) => ({ ...shot, frame: (pen, moment) => {
  'worklet';
  frame(pen, moment);
  dimmed(pen, colour, strength);
} }));

export function since(grown: number, start: number, wait: number, length: number) {
  'worklet';
  return ease((grown - start - wait) / length);
}
