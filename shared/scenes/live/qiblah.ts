import { ease, WIDTH, type Frame, type Rgb } from './pen';
import { overPages, shaded } from './shots';

const SHADE: Rgb = [7, 10, 34];
const TREAD: Rgb = [58, 42, 72];
const ROAD = 1.5;
const MOONS = Array.from({ length: 17 }, (_, i) => {
  const row = Math.floor(i / 6),
    column = i % 6,
    count = row === 2 ? 5 : 6;
  return { x: 900 - (column + (6 - count) / 2) * 144, y: 940 + row * 165 + Math.sin(((column + 0.5) / count) * Math.PI) * -34 };
});
const SEVENTEENTH = 16;
const FIRST_MOON = 0.8;
const COUNTED = 6;
const SIX_MONTHS = [9, 3.3, 4];
const TURNING = [3.3, 3.3, 7.2];
const SOUTH = [4.5, 3.3, 4, 3.8, 5, 7];

const city: Frame = (pen, { grown, length, wind }) => {
  'worklet';
  const near = ease(grown / (length * 2)),
    z = 1.12 - near * 0.12;
  pen.layer('sky', 1, wind * 60, -10 + near * 10);
  pen.within(540, 1500, z, z, 0, () => pen.layer('town'));
};

const months: Frame = (pen, { grown, wind }) => {
  'worklet';
  pen.layer('sky');
  MOONS.forEach(({ x, y }, i) => {
    const doubt = i === SEVENTEENTH,
      shown = ease((grown - FIRST_MOON - (i * COUNTED) / SEVENTEENTH - (doubt ? 0.9 : 0)) / 0.7);
    pen.layer('moon', doubt ? shown * 0.62 : shown, x + wind * 80, y + (1 - shown) * 16);
  });
};

const road: Frame = (pen, { grown, length }) => {
  'worklet';
  const wide = WIDTH * ROAD,
    gone = -ease(grown / (length * 1.05)) * (wide - WIDTH);
  pen.layer('sky', 1, gone * 0.35);
  pen.layer('road', 1, gone);
  for (let i = 0; i < 22; i++) {
    const seen = Math.max(0, Math.min(1, ((grown / length) * 5.4 - 0.3 - i * 0.2) * 5)),
      x = 120 + i * 62;
    if (seen <= 0) continue;
    const at = x + gone,
      y = 1752 - Math.sin((x / wide) * Math.PI) * 38 + (i % 2 ? 22 : -20);
    pen.streaks([at - 2, y, at + 17, y + 1], 17, TREAD, seen * 0.85);
    pen.streaks([at - 17, y - 1, at - 14, y - 1], 13, TREAD, seen * 0.85);
  }
};

const turning: Frame = (pen, { grown, wind }) => {
  'worklet';
  const [first, second] = TURNING,
    turned = ease((grown - first - second - 0.3) / 6.4),
    at = Math.max(-2 * WIDTH, Math.min(0, -(1 - turned) * WIDTH * 2 + wind * 200));
  pen.layer('jerusalem', 1, at);
  pen.layer('door', 1, at);
  pen.layer('makkah', 1, at);
};

const south: Frame = (pen, { grown, wind }) => {
  'worklet';
  const gone = ease(grown / 30),
    z = 1 + 0.1 * gone,
    nearer = 1 + 0.2 * gone;
  pen.within(560, 1380, z, z, 0, () => pen.layer('land'));
  pen.layer('moon', 1, 560, 1090 - gone * 60);
  pen.within(560, 1500, nearer, nearer, wind * 0.2, () => pen.layer('palms'));
};

export const qiblahShots = shaded(
  [
    ...overPages(0, city, ['city'], [5, 5]),
    ...overPages(1, months, ['months'], SIX_MONTHS),
    ...overPages(2, road, ['road'], [5]),
    ...overPages(3, turning, ['turning'], TURNING),
    ...overPages(4, south, ['months', 'south'], SOUTH),
  ],
  SHADE,
  0.8,
);
