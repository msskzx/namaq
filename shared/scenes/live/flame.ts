import type { Pen, Rgb } from './pen';

const DRAWINGS = 12;
const BENDS = 14;
const AMBER: Rgb = [255, 190, 110];
const COATS: { colour: Rgb; size: number }[] = [
  { colour: [16, 10, 20], size: 1.12 },
  { colour: [232, 118, 44], size: 1 },
  { colour: [255, 198, 90], size: 0.72 },
  { colour: [255, 251, 228], size: 0.42 },
];

export function flame(pen: Pen, x: number, y: number, high: number, clock: number, wind: number) {
  'worklet';
  if (high < 1) return;
  const time = Math.floor(clock * DRAWINGS) / DRAWINGS;
  const tall = high * (1 + 0.07 * Math.sin(time * 5.3) + 0.04 * Math.sin(time * 11.9)), bent = high * (0.1 * Math.sin(time * 3.1) + 0.06 * Math.sin(time * 7.7)) + wind * high * 4;
  for (const { colour, size } of COATS) {
    const up: number[] = [], down: number[] = [];
    for (let i = 0; i <= BENDS; i++) {
      const t = i / BENDS, half = high * 0.62 * size * Math.sqrt(t) * Math.pow(1 - t, 1.25), at = x + bent * t * t * size, level = y - tall * size * t;
      up.push(at - half, level);
      down.unshift(at + half, level);
    }
    pen.shape([...up, ...down], colour, 1);
  }
}

export function lit(pen: Pen, x: number, y: number, reach: number, strength: number, clock: number) {
  'worklet';
  const now = strength * (1 + 0.09 * Math.sin(clock * 5.3) * Math.sin(clock * 2.9));
  pen.glow(x, y, reach, [AMBER, AMBER, AMBER], [now, now * 0.35, 0], [0, 0.45, 1]);
}
