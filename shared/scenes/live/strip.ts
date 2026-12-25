import { HEIGHT, type Frame, type Pen, type Rgb } from './pen';
import type { Shot } from './shots';

export const VOID: Rgb = [6, 7, 10];
const STILL = 3;

export function onBlack(pen: Pen) {
  'worklet';
  pen.shade(0, HEIGHT, VOID, VOID, 1, 1);
}

export const still: Frame = pen => {
  'worklet';
  onBlack(pen);
  pen.layer('still');
};

export const stillPages = (count: number) => Array.from({ length: count }, () => STILL);
export const strip = (shots: Shot[]): Shot[] => shots.map(shot => ({ ...shot, below: true }));
