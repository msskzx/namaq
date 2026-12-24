import { ease, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const PLANTS = [[110, 1810, 300, 3], [300, 1835, 380, 4], [500, 1815, 330, 5], [700, 1835, 400, 6], [900, 1810, 320, 7]] as const;
const SEEDS = [['1', 300, 0], ['2', 750, 0.8]] as const;
const falling = seeded(29);
const DROPS = Array.from({ length: 200 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

function rise(pen: Pen, name: string, cx: number, foot: number, up: number, sway: number) {
  'worklet';
  if (up > 0) pen.within(cx, foot, 0.35 + up * 0.65, up, sway, () => pen.layer(name));
}

const split: Frame = (pen, { clock, grown }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('soil');
  const open = ease((grown - 1.6) / 3.4);
  SEEDS.forEach(([n, cx, late]) => {
    const up = ease((grown - 3.4 - late) / 4.5);
    if (up > 0) pen.within(cx, 1440, 1, up, 0, () => pen.layer(`root${n}`));
    rise(pen, `s${n}`, cx, 1420, up, Math.sin(clock * 0.8 + cx) * 0.02);
    pen.within(cx, 1532, 1, 1, 0.16 * open, () => pen.layer(`l${n}`, 1, -15 * open));
    pen.within(cx, 1532, 1, 1, -0.16 * open, () => pen.layer(`r${n}`, 1, 15 * open));
  });
  pen.layer('edge');
};

const living: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('soil');
  const back = ease((grown - length * 0.45) / 4);
  pen.layer('dry', 1 - 0.7 * ease((grown - 1) / 4) + 0.7 * back);
  pen.layer('root', ease((grown - 1) / 4));
  for (let i = 0; i < 3; i++) rise(pen, `p${i}`, 170 + i * 250, 1590, ease((grown - 0.5 - i * 0.8) / 4), Math.sin(clock * 0.7 + i) * 0.022 - wind * 0.3);
  pen.layer('p3', 1 - back);
  pen.layer('old', back);
  pen.layer('edge');
};

const dawn: Frame = (pen, { clock, grown }) => {
  'worklet';
  const up = ease((grown - 1) / 9);
  pen.layer('sky');
  pen.layer('stars', (0.85 + 0.15 * Math.sin(clock)) * (1 - up * 0.8));
  pen.layer('light', up, 0, 120 * (1 - up));
  pen.layer('moon', 1 - 0.35 * up);
  pen.layer('sun', ease((grown - 1.5) / 3), 0, 60 - 210 * up);
  pen.layer('land');
  pen.layer('edge');
};

const stars: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('a', 0.86 + 0.14 * Math.sin(clock * 0.7));
  pen.layer('b', 0.6 + 0.4 * Math.sin(clock * 0.9 + 2));
  pen.layer('sea');
  pen.layer('w0', 0.7 + 0.2 * Math.sin(clock * 0.8), Math.sin(clock * 0.5) * 14 + wind * 90);
  pen.layer('land');
  pen.layer('edge');
};

const rain: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('soil');
  PLANTS.forEach(([cx, foot], i) => rise(pen, `p${i}`, cx, foot, ease((grown - 1.5 - i * 0.5) / 4), Math.sin(clock * 0.7 + i) * 0.02 - wind * 0.3));
  for (let i = 0; i < 5; i++) rise(pen, `e${i}`, 200 + i * 190, 1850 + (i % 2) * 20, ease((grown - 8 - ((i * 3) % 5) * 0.6) / 4), Math.sin(clock * 0.8 + i * 1.4) * 0.024 - wind * 0.4);
  const ends: number[] = [],
    amount = ease(grown / 2) * (1 - 0.75 * ease((grown - 9) / 5));
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const y = 900 + ((phase + clock * speed * 0.55) % 1) * 900,
      a = u * 1100;
    ends.push(a, y, a - 3 + wind * 70, y + 44);
  }
  pen.streaks(ends, 2.6, [226, 240, 243], 0.55);
  pen.layer('edge');
};

const orchard: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const sway = (i: number) => Math.sin(clock * 0.6 + i * 1.7) * 0.016 - wind * 0.3;
  pen.layer('sky');
  pen.within(0, 980, 1, 1, sway(0), () => pen.layer('palm', ease(grown / 2), 0, 110));
  pen.within(60, 1010, 1, 1, sway(1), () => pen.layer('dates', ease((grown - 0.6) / 2.4), 0, 110));
  pen.within(795, 940, 1, 1, sway(2), () => pen.layer('vine', ease((grown - 3) / 2.4)));
  pen.within(1080, 1830, 1, 1, sway(3), () => pen.layer('olive', ease((grown - 5) / 2.4)));
  pen.within(0, 1880, 1, 1, sway(4), () => pen.layer('pome', ease((grown - 7) / 2.4)));
  pen.layer('edge');
};

const ripe: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const sway = (i: number) => Math.sin(clock * 0.6 + i * 1.5) * 0.016 - wind * 0.3;
  pen.layer('sky');
  pen.within(250, 1130, 1, 1, sway(0), () => pen.layer('flower', ease((grown - 0.4) / 2), 0, 130));
  pen.within(500, 1160, 1, 1, sway(1), () => pen.layer('young', ease((grown - 2.4) / 2.4), 0, 130));
  pen.within(800, 1140, 1, 1, sway(2), () => pen.layer('full', ease((grown - 4.8) / 2.8), 0, 130));
  pen.layer('bough', 1, 0, 130);
  pen.layer('edge');
};

export const frames = { split, living, dawn, stars, rain, orchard, ripe };
export const falaqShots = [
  ...overPages(0, split, ['split'], [9]),
  ...overPages(1, living, ['living'], [9]),
  ...overPages(2, dawn, ['dawn'], [10]),
  ...overPages(3, stars, ['stars'], [1, 1]),
  ...overPages(4, rain, ['rain'], [15]),
  ...overPages(5, orchard, ['orchard'], [10]),
  ...overPages(6, ripe, ['ripe'], [8]),
];
