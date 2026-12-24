import { ease, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const ARK = [540, 1290] as const;
const falling = seeded(19);
const DROPS = Array.from({ length: 230 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

function rain(pen: Pen, clock: number, wind: number, amount: number) {
  'worklet';
  if (amount <= 0) return;
  const ends: number[] = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const down = (phase + clock * speed * 0.55) % 1,
      x = u * 1300 - 60 - down * (120 - wind * 700),
      y = 920 + down * 1000;
    ends.push(x, y, x - 7 + wind * 60, y + 56);
  }
  pen.streaks(ends, 3, [214, 222, 218], 0.4);
}

function clouds(pen: Pen, clock: number, wind: number, seen = 1, dx = 0) {
  'worklet';
  pen.layer('clouds', seen, Math.sin(clock * 0.12) * 30 + wind * 120 + dx);
}

function drift(clock: number, wind: number, i: number, reach: number) {
  'worklet';
  return Math.sin(clock * (0.32 + i * 0.05) + i * 1.9) * reach + wind * (120 + i * 30);
}
function lift(clock: number, i: number) {
  'worklet';
  return Math.sin(clock * (0.5 + i * 0.06) + i * 2.3) * 16;
}

function wave(pen: Pen, clock: number, wind: number, i: number, reach: number, dy: number, spray = 1) {
  'worklet';
  const dx = drift(clock, wind, i, reach),
    up = lift(clock, i) + dy;
  pen.layer(`w${i}`, 1, dx, up);
  if (spray > 0) pen.layer(`s${i}`, spray * (0.65 + 0.35 * Math.sin(clock * 0.9 + i * 2)), dx + 8 * Math.sin(clock * 0.9 + i * 2), up - 6 * Math.sin(clock * 0.9 + i * 2));
}

function ark(pen: Pen, x: number, y: number, size: number, angle: number) {
  'worklet';
  pen.turned(ARK[0] + x, ARK[1] + y, angle, size, () => pen.layer('ark', 1, x, y));
}

const waves: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  clouds(pen, clock, wind);
  wave(pen, clock, wind, 0, 60, 0);
  ark(pen, -30 + grown * 8 + drift(clock, wind, 0, 60), 48 + lift(clock, 0), 1, -0.05 + Math.sin(clock * 0.5 + 1) * 0.06);
  wave(pen, clock, wind, 1, 60, 0);
  wave(pen, clock, wind, 2, 60, 0);
  rain(pen, clock, wind, 0.9);
};

const apart: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const rise = -80 * ease((grown - 6) / 14);
  pen.layer('sky');
  clouds(pen, clock, wind);
  pen.layer('mountain', 1, -190);
  wave(pen, clock, wind, 0, 36, 290 + rise);
  ark(pen, 160 + drift(clock, wind, 0, 36), 325 + rise + lift(clock, 0), 0.6, Math.sin(clock * 0.7 + 1) * 0.06);
  wave(pen, clock, wind, 1, 50, 130 + rise * 0.8);
  wave(pen, clock, wind, 2, 60, 60 + rise * 0.5);
  rain(pen, clock, wind, 0.9);
};

const covered: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const up = ease((grown - 0.3) / 6);
  pen.layer('sky');
  clouds(pen, clock, wind);
  pen.layer('mountain', 1, -190);
  wave(pen, clock, wind, 0, 36, 210);
  ark(pen, 160 + 150 * up + drift(clock, wind, 0, 36), 245 - 30 * up + lift(clock, 0), 0.6, Math.sin(clock * 0.7 + 1) * 0.06);
  const dx = Math.sin(clock * 0.3) * 30 + wind * 120 - 150 * up,
    dy = 700 * (1 - up) + Math.sin(clock * 0.5) * 12;
  pen.layer('wall', 1, dx, dy);
  pen.layer('spray', up * (0.65 + 0.35 * Math.sin(clock * 0.9)), dx + 8 * Math.sin(clock * 0.9), dy);
  wave(pen, clock, wind, 1, 50, 90 - 40 * up);
  wave(pen, clock, wind, 2, 60, 35);
  rain(pen, clock, wind, 0.9);
};

const swallow: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const low = ease((grown - 2.4) / 9);
  pen.layer('sky');
  clouds(pen, clock, wind, 1 - 0.85 * low, low * 120);
  pen.layer('hills');
  pen.layer('land');
  [0, 1, 2].forEach(i => wave(pen, clock, wind, i, 46 * (1 - low * 0.6), 40 + low * (1000 - i * 210), 0));
  rain(pen, clock, wind, 0.9 * (1 - ease((grown - 2) / 3.5)));
};

const judi: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.glow(230, 1240, 460, [[255, 230, 160], [250, 205, 130], [230, 180, 120]], [0.22 + 0.05 * Math.sin(clock * 0.8), 0.08, 0], [0, 0.45, 1]);
  pen.layer('hills');
  pen.layer('judi');
  ark(pen, 156, -78, 0.95, -0.03);
  pen.layer('stones');
  pen.layer('water', 1, Math.sin(clock * 0.3) * 40 + wind * 160, Math.sin(clock * 0.5) * 3);
};

export const frames = { waves, apart, covered, swallow, judi };
export const fulkShots = [
  ...overPages(0, waves, ['waves'], [10]),
  ...overPages(1, apart, ['waves', 'apart'], [15.1, 20.2]),
  ...overPages(2, covered, ['waves', 'apart', 'covered'], [8]),
  ...overPages(3, swallow, ['waves', 'swallow'], [12]),
  ...overPages(4, judi, ['waves', 'judi'], [8]),
];
