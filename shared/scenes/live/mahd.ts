import { clamp, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen } from './pen';
import { overPages, since } from './shots';
import { stand } from './stand';

export const SKYLINE = 1130;
export const PRINT_KINDS = 5;
const ROWS = [0, 62, 138, 232, 346, 486, 660, 880].map(down => SKYLINE + down);
const COLUMNS = 11;

const pieced = seeded(14);
const JOLTS = ROWS.map(() => Array.from({ length: COLUMNS + 1 }, () => [(pieced() - 0.5) * 40, (pieced() - 0.5) * 20]));
function corner(i: number, j: number) {
  const x = 540 + (i - 5) * lerp(150, 330, j / 7) * 0.9 + JOLTS[j][i][0] * (0.5 + j * 0.16);
  return [x, ROWS[j] - Math.sin(x * 0.0042 + j * 0.9 + 0.6) * (30 + j * 4) - 26 * (j < 2 ? 1 : 0) + JOLTS[j][i][1] * (0.3 + j * 0.14)];
}
export const PATCHES = ROWS.slice(1).flatMap((_, j) => Array.from({ length: COLUMNS }, (_patch, i) => ({
  corners: [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)], row: j, dye: pieced(), pale: pieced(), print: Math.floor(pieced() * PRINT_KINDS),
}))).filter(({ corners }) => corners.some(([x]) => x > -10) && corners.some(([x]) => x < WIDTH + 10));
const GREENING = PATCHES.map(({ corners, row, dye }) => ({ outline: corners.flat(), wait: 3.6 + dye * 5 + (6 - row) * 0.35 }));

const RAINED = 13;
const fallen = seeded(8);
const DROPS = Array.from({ length: 120 }, () => ({ x: fallen() * 1000 + 40, phase: fallen(), speed: 0.8 + fallen() * 0.5, lands: fallen() }));
const CLOUDS = [[230, 985, 0.86, -1], [830, 1000, 0.92, 1], [540, 1010, 1.02, -0.4]];

function drift(pen: Pen, name: string, x: number, y: number, size: number, clock: number, k: number) {
  'worklet';
  stand(pen, name, x + Math.sin(clock * 0.12 + k) * 46, y + Math.sin(clock * 0.3 + k) * 4, 1, size);
}

const land: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  stand(pen, 'sun', 215, 985, 1, 0.74, clock * 0.02 + grown * 0.02);
  drift(pen, 'cloud', 800 + wind * 400, 1015, 0.66, clock, 2);
  pen.layer('land');
};

const rain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const wet = since(grown, 0, 2, 2) * (1 - since(grown, 0, RAINED * 0.78, 2.4));
  pen.layer('sky');
  pen.layer('dead');
  for (const { outline, wait } of GREENING) {
    const green = since(grown, 0, wait, 1.8);
    if (green > 0) pen.clipped(outline, () => pen.layer('alive', green));
  }
  for (const { x, phase, speed, lands } of wet > 0 ? DROPS : []) {
    const down = (phase + clock * 0.62 * speed) % 1;
    stand(pen, 'drop', x - down * (14 - wind * 500), lerp(1010, lerp(SKYLINE + 60, HEIGHT, lands), down), wet * Math.min(1, (1 - down) * 6, down * 8));
  }
  const apart = (1 - ease(grown / 4)) * 260 + since(grown, 0, RAINED * 0.76, 4) * 120;
  CLOUDS.forEach(([x, y, size, side], i) => drift(pen, `cloud${i}`, x + side * apart + wind * 400, y, size, clock, i * 2));
};

type Voyage = { sailed: number; sun: { x: number; y: number; size: number; sinks: number }; ship: { from: number[]; to: number[]; row: number } };
const SWELLS = 5;
const voyage = ({ sailed, sun, ship: { from, to, row } }: Voyage): Frame => (pen, { grown, clock, wind }) => {
  'worklet';
  const gone = clamp(grown / sailed), size = lerp(from[2], to[2], gone);
  const x = lerp(from[0], to[0], gone), y = lerp(from[1], to[1], gone) + Math.sin(clock * 0.9) * 7 * size;
  pen.layer('sky');
  stand(pen, 'sun', sun.x, sun.y + sun.sinks * gone, sun.sinks ? since(grown, 0, 0.8, 1) : 1, sun.size);
  drift(pen, 'cloud', 300 + wind * 300, 1130, 0.62, clock, 1);
  drift(pen, 'cloud', 930 + wind * 300, 1120, 0.46, clock, 4);
  for (let i = 0; i < SWELLS; i++) {
    if (i === row) pen.turned(x, y, Math.sin(clock * 0.72) * 0.022 + wind * 0.4, size, () => {
      pen.layer('ship', 1, x, y);
      pen.within(x, y, 1 + Math.sin(clock * 1.1) * 0.012 + wind * 0.3, 1, 0, () => pen.layer('sail', 1, x, y));
    });
    pen.layer(`swell${i}`, 1, Math.sin(clock * (0.5 - i * 0.03) + i * 1.3) * (12 + i * 5) + wind * 60, Math.sin(clock * (0.8 - i * 0.05) + i) * (3 + i * 2));
  }
};

const AT_SEA = [8, 14];
const HOMEWARD = 9;
export const mahdShots = [
  ...overPages(0, land, ['land'], [7]),
  ...overPages(1, rain, ['rain'], [RAINED]),
  ...overPages(2, voyage({ sailed: 22, sun: { x: 165, y: 1080, size: 0.5, sinks: 0 }, ship: { from: [690, 1455, 0.68], to: [560, 1455, 0.68], row: 2 } }), ['sea'], AT_SEA),
  ...overPages(3, voyage({ sailed: HOMEWARD, sun: { x: 330, y: 1160, size: 0.8, sinks: 90 }, ship: { from: [640, 1338, 0.42], to: [520, 1318, 0.3], row: 1 } }), ['home'], [HOMEWARD]),
];
