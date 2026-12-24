import { clamp, dimmed, ease, type Frame, type Rgb } from './pen';
import { overPages, type Shot } from './shots';

const SHADE: Rgb = [20, 10, 4];
const PAGE = 6;
const SHIMMER = 0.05;

type Turn = { x?: number; y?: number; closer?: number; dark?: number; sheet?: string };
function metal(picture: number, name: string, pages: number, { x = 540, y = 1200, closer = 0.045, dark = 0.7, sheet = name }: Turn = {}): Shot[] {
  const frame: Frame = (pen, { grown, clock, wind }) => {
    'worklet';
    const turned = ease(grown / (pages * PAGE));
    const zoom = 1 + closer * turned;
    pen.within(x, y, zoom, zoom, 0, () => {
      pen.layer('first');
      pen.layer('second', clamp(turned * (1 - SHIMMER) + SHIMMER * (0.5 + 0.5 * Math.sin(clock * 0.8)) + wind));
    });
    dimmed(pen, SHADE, dark);
  };
  return overPages(picture, frame, [sheet], Array.from({ length: pages }, () => PAGE));
}

export const duhaShots = [
  ...metal(0, 'duha', 1, { dark: 0.85 }),
  ...metal(1, 'night', 2, { closer: 0.03 }),
  ...metal(2, 'dawn', 2),
  ...metal(3, 'home', 1, { y: 1400, closer: 0.07 }),
  ...metal(4, 'path', 1, { x: 600, y: 1290, closer: 0.08 }),
  ...metal(5, 'harvest', 1),
  ...metal(6, 'threshold', 2, { y: 1500 }),
  ...metal(7, 'last', 1, { dark: 1.25, sheet: 'duha' }),
];
