import { clamp, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords, overPages, since } from './shots';

export const BOUGH = [1160, 1010];
export const SPROUT = [470, 1690];
export const DOOR = { left: 210, right: 870 };
export const road = (u: number): [number, number] => {
  'worklet';
  return [540 + Math.sin(u * 5.4 + 0.5) * lerp(26, 250, u) + lerp(50, -40, u), lerp(1140, 1960, Math.pow(u, 1.35))];
};
const LENGTHS = { eve: 7, night: 6.5, morn: 5, tools: 6, road: 7.5, gate: 6, grey: 7, hope: 7, last: 2 };
const SUNSET: Rgb = [255, 220, 154];
const SUNRISE: Rgb = [255, 224, 166];
const HOPE: Rgb = [255, 228, 172];
const NIGHT: Rgb = [10, 16, 38];
const ASH: Rgb = [44, 46, 60];
const GREY: Rgb = [58, 65, 81];
const FOOT: Rgb = [58, 42, 58];
const PLANK: Rgb = [40, 29, 39];
const PLANK_LIT: Rgb = [48, 36, 46];
const STAR: Rgb = [244, 237, 220];

const SMOKE = [[150, 1700], [330, 1500], [455, 1330], [640, 1350], [800, 1540], [960, 1730]];
const skyward = seeded(31);
const STARS = Array.from({ length: 190 }, () => ({ alpha: 0.3 + skyward() * 0.6, x: skyward() * WIDTH, y: 50 + skyward() * 1000, size: 1 + Math.pow(skyward(), 2) * 2.4 })).filter(clearOfWords);

function dusk(pen: Pen, colour: Rgb, strength: number) {
  'worklet';
  pen.shade(0, 620, colour, colour, 0.97 * strength, 0.86 * strength);
  pen.shade(620, 380, colour, colour, 0.86 * strength, 0);
}

function sun(pen: Pen, x: number, y: number, radius: number, colour: Rgb, alpha: number) {
  'worklet';
  pen.glow(x, y, radius * 5, [colour, colour], [alpha, 0], [0.18, 1]);
  pen.layer('sun', 1, x, y);
}

const eve: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const on = ease(grown / LENGTHS.eve), closer = 1 + 0.06 * on;
  pen.layer('sky');
  sun(pen, 238, lerp(1000, 1125, on), 87, SUNSET, 0.5);
  pen.layer('garden');
  pen.within(1080, 1100, closer, closer, 0, () => pen.turned(BOUGH[0], BOUGH[1], Math.sin(clock * 0.7) * 0.006 + wind * 0.25, 1, () => pen.layer('bough')));
};

const night: Frame = (pen, { grown }) => {
  'worklet';
  const closer = 1 + 0.05 * ease(grown / LENGTHS.night), passing = lerp(1750, -650, since(grown, 0, 0.6, LENGTHS.night - 0.6));
  pen.within(540, 1236, closer, closer, 0, () => {
    pen.layer('rows');
    for (let k = 0; k < 6; k++) {
      const x = passing + (k - 2.5) * 150, y = 1240 + Math.sin(k * 2) * 160;
      pen.turned(x, y, 0, 8, () => pen.layer('dark', 0.62, x, y));
    }
  });
  dusk(pen, NIGHT, 1);
};

const morn: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const closer = 1.05 + 0.03 * ease(grown / LENGTHS.morn);
  pen.within(540, 1236, closer, closer, 0, () => {
    pen.layer('rows');
    SMOKE.forEach(([x, y], i) => {
      for (let k = 0; k < 16; k++) {
        const up = (k / 16 + clock * 0.035 + i * 0.13) % 1, at = x + Math.sin(up * 5 + i + clock * 0.25) * 26 * up + wind * 500 * up, high = y - up * (260 + i * 30);
        pen.turned(at, high, 0, (16 + up * 62) / 40, () => pen.layer('smoke', 0.12 * Math.sin(Math.PI * up), at, high));
      }
    });
  });
  dusk(pen, ASH, 1);
};

const tools: Frame = (pen, { grown }) => {
  'worklet';
  const on = ease(grown / LENGTHS.tools), closer = 1 + 0.04 * on;
  pen.layer('sky');
  sun(pen, 300, lerp(1500, 1400, on), 60, SUNRISE, 0.45);
  pen.layer('land');
  pen.within(540, 1700, closer, closer, 0, () => pen.layer('tools'));
  pen.layer('front');
};

const walk: Frame = (pen, { grown }) => {
  'worklet';
  pen.layer('land');
  const count = 34, walked = ((grown - 0.4) / (LENGTHS.road - 0.6)) * count;
  for (let i = 0; i < count; i++) {
    const set = clamp(walked - i);
    if (set <= 0) break;
    const u = 1 - 0.93 * (i / count), [x, y] = road(u), size = lerp(0.12, 1.3, Math.pow(u, 1.25));
    for (const side of [-46, 34]) {
      const at = x + (side + (i % 2 ? 13 : -13)) * size;
      pen.within(at, y, 0.64, 1, 0, () => pen.dot(at, y, 14 * size, FOOT, set * 0.72));
    }
  }
  pen.layer('basket');
};

const gate: Frame = (pen, { grown }) => {
  'worklet';
  const open = since(grown, 0, 0.4, 2.4), closer = 1 + 0.1 * ease(grown / LENGTHS.gate), wide = lerp(330, 34, open);
  pen.within(540, 1240, closer, closer, 0, () => pen.layer('garden'));
  for (const side of [-1, 1]) {
    const hinge = 540 + side * 330;
    for (let i = 0; i < 4; i++) {
      const a = hinge - (side * wide * i) / 4, b = hinge - (side * wide * (i + 0.9)) / 4;
      pen.shape([a, 880 - (1 - i / 4) * open * 46 * (1 - i / 4) * 0.3, b, 880, b, HEIGHT, a, HEIGHT], i % 2 ? PLANK_LIT : PLANK, 1);
    }
  }
  pen.layer('arch');
};

const grey: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const farther = 1.06 - 0.05 * ease(grown / LENGTHS.grey);
  pen.layer('sky');
  pen.turned(540, HEIGHT, 0.02 * Math.sin(clock * 0.12) + wind * 0.15, farther, () => pen.layer('branches'));
  dusk(pen, GREY, 0.85);
};

const hope: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const up = since(grown, 0, LENGTHS.hope * 0.4, LENGTHS.hope * 0.5), on = ease(grown / LENGTHS.hope);
  pen.layer('sky');
  sun(pen, 760, lerp(1420, 1270, on), 90, HOPE, 0.5);
  pen.layer('land');
  if (up > 0) pen.turned(SPROUT[0], SPROUT[1], Math.sin(clock * 0.8) * 0.02 + wind * 0.8, up, () => pen.layer('sprout'));
  pen.layer('front');
};

const last: Frame = (pen, { clock }) => {
  'worklet';
  pen.layer('sky');
  for (const { x, y, size, alpha } of STARS) pen.dot(x, y, size, STAR, alpha * (0.85 + 0.15 * Math.sin(clock * 0.7 + x)));
  pen.layer('land');
};

export const qalamShots = [
  ...overPages(0, eve, ['eve'], [LENGTHS.eve]),
  ...overPages(1, night, ['night'], [LENGTHS.night]),
  ...overPages(2, morn, ['morn'], [LENGTHS.morn]),
  ...overPages(3, tools, ['tools'], [LENGTHS.tools]),
  ...overPages(4, walk, ['road'], [LENGTHS.road]),
  ...overPages(5, gate, ['gate'], [LENGTHS.gate]),
  ...overPages(6, grey, ['grey'], [LENGTHS.grey]),
  ...overPages(7, hope, ['hope'], [LENGTHS.hope]),
  ...overPages(8, last, ['last'], [LENGTHS.last]),
];
