import { clamp, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords } from './shots';

export const HORIZON = 1290;
const ROWS = 15;
const DRY_AFTER_CROP = 7;
const ROW_Y = Array.from({ length: ROWS }, (_, j) => HORIZON + 44 + Math.pow((j + 1) / ROWS, 1.7) * 560);

const STAR: Rgb = [247, 236, 210];
const NIGHT_TOP: Rgb = [40, 24, 60];
const NIGHT_FOOT: Rgb = [30, 18, 50];
const RAIN: Rgb = [226, 238, 238];
const SUN: readonly Rgb[] = [[255, 244, 214], [255, 226, 170], [255, 214, 150]];
const FIRE: readonly Rgb[] = [[240, 150, 70], [190, 90, 50], [120, 50, 40]];

const starRandom = seeded(31);
const STARS = Array.from({ length: 170 }, () => {
  const alpha = 0.35 + starRandom() * 0.6;
  return { alpha, x: starRandom() * WIDTH, y: 60 + starRandom() * HORIZON * 0.837, radius: 0.8 + starRandom() * starRandom() * 2.6 };
}).filter(clearOfWords);

const LOOKS = 4;
const rainRandom = seeded(7);
const DROPS = Array.from({ length: 380 }, () => ({ x: rainRandom() * 1240 - 60, phase: rainRandom(), speed: 0.6 + rainRandom() * 0.8, first: rainRandom() }))
  .map(drop => ({ ...drop, length: 24 + drop.speed * 34, look: Math.floor(drop.first * LOOKS) }));

function starlight(pen: Pen, count: number, alpha: number, clock: number) {
  'worklet';
  if (alpha <= 0) return;
  for (let i = 0; i < Math.min(count, STARS.length); i++) {
    const star = STARS[i];
    pen.dot(star.x, star.y, star.radius, STAR, alpha * star.alpha * (0.82 + 0.18 * Math.sin(clock * (0.7 + (i % 7) * 0.23) + i * 1.9)));
  }
}

function row(pen: Pen, name: string, j: number, height: number, lean: number, alpha: number, withered = 0) {
  'worklet';
  if (height <= 0 || alpha <= 0) return;
  const shown = alpha * ease(height / 0.16);
  pen.within(WIDTH / 2, ROW_Y[j], 1, height, lean, () => {
    if (withered < 1) pen.layer(`${name}${j}`, shown);
    if (withered > 0) pen.layer(`${name}${j}`, shown * withered, 0, 0, 'withered');
  });
}

function near(pen: Pen, zoom: number, paint: () => void) {
  'worklet';
  pen.within(WIDTH / 2, HORIZON, zoom, zoom, 0, paint);
}

function flames(pen: Pen, x: number, y: number, size: number, lit: number, clock: number, wind: number) {
  'worklet';
  const bright = lit * (0.95 + 0.05 * Math.sin(clock * 2.1) + 0.03 * Math.sin(clock * 3.7 + 1));
  pen.glow(x, y - 60 * size, 560 * size, FIRE, [0.5 * bright, 0.26 * bright, 0], [0, 0.4, 1]);
  for (let i = 0; i < 3; i++) {
    const height = clamp(lit * 1.25 - i * 0.1);
    if (height <= 0) continue;
    pen.within(x, y, 0.55 + 0.45 * height, height * (0.95 + 0.07 * Math.sin(clock * 2.9 + i * 1.9)), Math.sin(clock * 1.7 + i * 1.3) * 0.05 - wind * (1 + i * 0.4), () => pen.layer(`flame${i}`));
  }
  pen.layer('wood');
}

const dawn: Frame = (pen, { grown, length, clock }) => {
  'worklet';
  pen.layer('night');
  pen.layer('light', ease(grown / length));
  starlight(pen, 90, 0.8 * (1 - ease(grown / (length * 0.8))), clock);
  near(pen, 1.04 - 0.04 * ease(grown / length), () => pen.layer('land'));
};

const sun: Frame = (pen, { grown, length, clock }) => {
  'worklet';
  const up = ease(grown / (length * 0.95));
  const y = lerp(190, -70, up);
  pen.layer('sky');
  pen.glow(750, 1165 + y, 420, SUN, [0.34 + 0.05 * Math.sin(clock * 0.9), 0.13, 0], [0, 0.4, 1]);
  pen.layer('sun', 1, 0, y);
  pen.layer('land');
  const dark = 1 - ease(grown / (length * 0.7));
  if (dark > 0) pen.shade(HORIZON + 18, HEIGHT - HORIZON, NIGHT_TOP, NIGHT_FOOT, 0.55 * dark, 0.7 * dark);
};

const crop: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  for (let j = 0; j < ROWS; j++) row(pen, 'crop', j, ease((grown - 0.5 - j * 0.12) / 3.1), Math.sin(clock * 1.1 + j * 0.55) * 0.022 - wind, 1);
};

const dry: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const withered = ease((grown - 0.5) / 2.2);
  pen.layer('sky');
  pen.layer('dusty', withered);
  pen.layer('land');
  pen.layer('parched', withered);
  for (let j = 0; j < ROWS; j++) {
    const fallen = ease((grown - 2 - ((j * DRY_AFTER_CROP) % ROWS) * 0.13) / 1.7);
    row(pen, 'straw', j, 1, 0, ease((fallen - 0.45) / 0.5));
    row(pen, 'crop', j, 1 - 0.8 * fallen, (Math.sin(clock * 1.1 + j * 0.55) * 0.022 - wind) * (1 - fallen) - fallen * 1.5, 1 - ease((fallen - 0.72) / 0.28), withered);
  }
};

const rain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const gathered = ease(grown / 3.4);
  pen.layer('sky');
  pen.within(WIDTH / 2, 850, 1.07, 1.07, 0, () => {
    pen.layer('cloud0', clamp(grown), -620 * (1 - gathered) + Math.sin(clock * 0.22) * 22 + wind * 160);
    pen.layer('cloud1', clamp(grown), 620 * (1 - gathered) - Math.sin(clock * 0.19) * 20 + wind * 220);
    pen.layer('cloud2', ease((grown - 1) / 2.2), Math.sin(clock * 0.16) * 16 + wind * 120);
  });
  pen.layer('land');
  for (let j = 0; j < ROWS; j++) row(pen, 'sprout', j, ease((grown - 2.8 - j * 0.06) / 3.2), Math.sin(clock * 1.4 + j) * 0.02 - wind, 1);
  const falling = ease((grown - 2) / 2);
  if (falling <= 0) return;
  const slant = 0.08 - wind;
  const ends: number[][] = [];
  for (let look = 0; look < LOOKS * 2; look++) ends.push([]);
  for (const drop of DROPS) {
    if (drop.first > falling) continue;
    const down = (drop.phase + clock * drop.speed * 0.85) % 1;
    const y = 930 + down * 1000, x = drop.x - down * (70 - wind * 700);
    ends[drop.look + (down < 0.07 ? LOOKS : 0)].push(x, y, x - drop.length * slant, y + drop.length);
  }
  for (let look = 0; look < LOOKS; look++) {
    const alpha = 0.2 + ((look + 0.5) / LOOKS) * 0.42;
    pen.streaks(ends[look], 3.4, RAIN, alpha);
    pen.streaks(ends[look + LOOKS], 3.4, RAIN, alpha * 0.3);
  }
};

const CRUSTS = 28;
const salt: Frame = (pen, { grown, clock }) => {
  'worklet';
  const shrunk = ease((grown - 1.3) / 3);
  const pool = (name: string, size: number, alpha: number) => {
    'worklet';
    if (alpha > 0) pen.within(560, 1600, size, size, 0, () => pen.layer(name, alpha));
  };
  pen.layer('sky');
  pen.layer('land');
  pool('ring', 1, shrunk);
  pool('crust', 1, ease((grown - 1.1) / 2.4));
  pool('fresh', 1.02 - 0.27 * shrunk, 1 - ease((grown - 2.6) / 1.8));
  pool('bitter', 1.36 - 0.36 * shrunk, ease((grown - 1.6) / 2.2));
  pen.layer('gleam', 0.8, Math.sin(clock * 0.7) * 12);
  for (let i = 0; i < CRUSTS; i++) {
    const alpha = ease((grown - 2 - (i % 9) * 0.22) / 1.2);
    if (alpha > 0) pen.layer(`salt${i}`, alpha);
  }
};

const fire: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  starlight(pen, 70, 1, clock);
  pen.layer('land');
  pen.layer('tree', 1, 0, 0, 'dusk');
  pen.layer('tree', ease((grown - 2.6) / 2.8));
  flames(pen, 770, 1640, 1, ease((grown - 0.8) / 2.6), clock, wind);
};

const still: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  starlight(pen, 70, 1, clock);
  starlight(pen, 170, ease(grown / 5), clock);
  near(pen, 1.05 - 0.05 * ease(grown / length), () => {
    pen.layer('land');
    flames(pen, 560, 1440, 0.3, 1, clock, wind);
  });
};

export const waqiahFrames = { dawn, sun, crop, dry, rain, salt, fire, still };
export const waqiahShots = [
  { frame: dawn, sheets: ['dawn'], length: 8 },
  { frame: sun, sheets: ['sun'], length: 10 },
  { frame: crop, sheets: ['crop'], length: 5.5 },
  { frame: dry, sheets: ['crop', 'dry'], length: 5.6 },
  { frame: rain, sheets: ['rain'], length: 7 },
  { frame: salt, sheets: ['salt'], length: 5 },
  { frame: fire, sheets: ['fire'], length: 5.4 },
  { frame: still, sheets: ['still'], length: 6 },
];
