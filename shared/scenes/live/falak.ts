import { clamp, ease, type Frame } from './pen';
import { overPages } from './shots';

export const KINDS = [
  [1, 130, 1870, 520, 3],
  [0, 300, 1880, 690, 4],
  [2, 455, 1870, 440, 5],
  [4, 610, 1880, 760, 6],
  [3, 770, 1870, 560, 7],
  [6, 930, 1880, 700, 8],
  [5, 1030, 1870, 420, 9],
] as const;
const PHASES = 9;
export const SPIN = [540, 1420] as const;
export const RINGS = [345, 218] as const;
const PLANTS = [['p0', 230, 1500, 0.2], ['p1', 850, 1540, 0.9], ['vine', 540, 1610, 1.7]] as const;

const ground: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('dead');
  pen.layer('green', ease((grown - 2.6) / 4));
  for (let i = 0; i < 9; i++) {
    const up = ease((grown - 4.2 - ((i * 5) % 9) * 0.3) / 3);
    if (up > 0) pen.within(70 + i * 118, 1700 + (i % 2) * 130, 0.3 + up * 0.7, up, Math.sin(clock * 0.8 + i) * 0.02 - wind * 0.4, () => pen.layer(`w${i}`));
  }
};

const garden: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  const sway = Math.sin(clock * 0.6) * 0.012 - wind * 0.25;
  PLANTS.forEach(([name, a, b, late], i) => {
    const up = ease((grown - late) / 3);
    pen.within(a, b, 0.4 + up * 0.6, up, i === 2 ? 0 : sway, () => pen.layer(name));
  });
  const flow = ease((grown - 4) / 3);
  pen.layer('w0', flow, Math.sin(clock * 0.7) * 26 + wind * 120, 26 * (1 - flow) + Math.sin(clock) * 4);
  pen.layer('w1', flow, -Math.sin(clock * 0.6 + 1) * 26 + wind * 160, 40 * (1 - flow) + Math.sin(clock * 0.9 + 2) * 4);
  pen.layer('bank');
};

const fruit: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('branch');
  pen.within(330, 900, 1, 1, Math.sin(clock * 0.7) * 0.02 - wind * 0.4, () => [2, 1, 0].forEach((k) => pen.layer(`g${k}`, ease((grown - 0.3 - k * 1.1) / 1.8))));
  pen.within(790, 900, 1, 1, Math.sin(clock * 0.6 + 1) * 0.02 - wind * 0.4, () => [0, 1, 2].forEach((k) => pen.layer(`d${k}`, ease((grown - 0.8 - k * 1.1) / 1.8))));
  pen.layer('leaves');
};

const kinds: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  KINDS.forEach(([, cx, foot], i) => {
    const up = ease((grown - 0.2 - ((i * 3) % 7) * 0.7) / 2.8);
    if (up > 0) pen.within(cx, foot, 0.3 + up * 0.7, up, Math.sin(clock * 0.7 + i * 1.3) * 0.022 - wind * 0.4, () => pen.layer(`k${i}`));
  });
  pen.layer('land');
};

const night: Frame = (pen, { clock, grown }) => {
  'worklet';
  const away = ease((grown - 1.4) / 6.4) * 1230;
  pen.layer('sky');
  pen.layer('stars', 0.8 + 0.2 * Math.sin(clock * 0.8));
  pen.layer('dark');
  pen.layer('day', 1, -away);
  pen.layer('edge', clamp(away / 40), 1080 - away - 30);
};

const sun: Frame = (pen, { grown }) => {
  'worklet';
  const a = Math.PI * (0.2 + 0.72 * ease(grown / 11));
  pen.layer('sky');
  pen.layer('path');
  pen.glow(540 + Math.cos(a) * 400, 1540 - Math.sin(a) * 510, 420, [[255, 226, 150], [255, 200, 120], [240, 160, 90]], [0.5, 0.18, 0], [0, 0.45, 1]);
  pen.layer('sun', 1, Math.cos(a) * 400, -Math.sin(a) * 510);
  pen.layer('land');
};

const moon: Frame = (pen, { clock, grown }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('stars', 0.75 + 0.25 * Math.sin(clock * 0.8));
  for (let i = 0; i < PHASES; i++) pen.layer(`m${i}`, ease(grown - 0.3 - i * 0.6));
  pen.layer('big', ease((grown - 5.8) / 1.6));
  pen.layer('stalk', ease((grown - 7) / 1.8));
};

const orbits: Frame = (pen, { clock, grown }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('stars', 0.75 + 0.25 * Math.sin(clock * 0.8));
  pen.layer('rings');
  const s = 3.1 - grown * 0.12,
    m = 2.2 - grown * 0.2,
    [big, small] = RINGS;
  pen.glow(SPIN[0] + Math.cos(s) * (big + 6), SPIN[1] + Math.sin(s) * (big + 6), 300, [[255, 214, 130], [240, 170, 90], [200, 120, 80]], [0.45, 0.15, 0], [0, 0.45, 1]);
  pen.layer('sun', 1, Math.cos(s) * (big + 6), Math.sin(s) * (big + 6));
  pen.layer('moon', 1, Math.cos(m) * (small + 6), Math.sin(m) * (small + 6));
};

export const frames = { ground, garden, fruit, kinds, night, sun, moon, orbits };
export const falakShots = [
  ...overPages(0, ground, ['ground'], [10.5]),
  ...overPages(1, garden, ['garden'], [7.5]),
  ...overPages(2, fruit, ['fruit'], [5]),
  ...overPages(3, kinds, ['kinds'], [7.5]),
  ...overPages(4, night, ['night'], [8]),
  ...overPages(5, sun, ['sun'], [11]),
  ...overPages(6, moon, ['moon'], [9]),
  ...overPages(7, orbits, ['orbits'], [20]),
];
