import { ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords, overPages, since, startsOf } from './shots';

export const SHORE = 1340;
export const FULL_MOON = 128;
const MOON_X = 400;
const TILT = 0.42;
const EDGE = 24;
const PAGES = [6, 7, 8, 7];
const [, NIGHTFALL, FULLNESS] = startsOf(PAGES);
const END = PAGES.reduce((sum, length) => sum + length, 0);
const DARK: Rgb = [10, 10, 28];
const WATER = [0, SHORE + 8, WIDTH, SHORE + 8, WIDTH, SHORE + 408, 0, SHORE + 408];

const starry = seeded(44);
const STARS = Array.from({ length: 150 }, () => ({ x: starry() * WIDTH, y: 24 + starry() * 1080, size: 0.14 + starry() * starry() * 0.55, late: starry() }))
  .filter(star => clearOfWords(star) && Math.hypot(star.x - MOON_X, (star.y - 1020) * 0.75) > 190);

function inlaid(pen: Pen, name: string, light: number, alpha = 1, dx = 0, dy = 0) {
  'worklet';
  if (alpha <= 0) return;
  pen.layer(name, alpha, dx, dy);
  pen.layer(`${name}Turned`, alpha * light, dx, dy);
}
function leaning(pen: Pen, name: string, x: number, y: number, light: number, lean: number) {
  'worklet';
  pen.within(x, y, 1, 1, lean, () => inlaid(pen, name, light, 1, x, y));
}

function litPart(x: number, y: number, lit: number) {
  'worklet';
  const points: number[] = [], cos = Math.cos(TILT), sin = Math.sin(TILT);
  for (let i = 0; i <= EDGE * 2; i++) {
    const back = i > EDGE, turn = (back ? 2 * EDGE - i : i) / EDGE * Math.PI - Math.PI / 2;
    const across = Math.cos(turn) * FULL_MOON * (back ? 1 - 2 * lit : 1), down = Math.sin(turn) * FULL_MOON;
    points.push(x + across * cos - down * sin, y + across * sin + down * cos);
  }
  return points;
}

const world: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const night = ease((grown - NIGHTFALL + 0.6) / 6), full = since(grown, FULLNESS, 0.2, 7), risen = since(grown, NIGHTFALL, 1.5, 3);
  const light = 0.5 + 0.5 * Math.sin(clock * 0.5 + wind * 12), other = 0.5 + 0.5 * Math.sin(clock * 0.43 + 1.3 + wind * 12);
  const closer = 1 + 0.035 * ease(grown / END), rocked = Math.sin(clock * 0.4) * 5;
  pen.within(540, 1300, closer, closer, 0, () => {
    pen.layer('ground');
    inlaid(pen, 'dusk', light, 1 - night);
    STARS.forEach(({ x, y, size, late }, i) => {
      const on = since(grown, NIGHTFALL, 0.4 + late * 5, 1.6);
      if (on > 0) pen.within(x, y, size, size, 0, () => inlaid(pen, 'star', 0.5 + 0.5 * Math.sin(clock * 0.9 + i), on * (0.7 + 0.3 * Math.sin(clock * (0.6 + late) + i)), x, y));
    });
    if (risen > 0) {
      const y = lerp(1060, 985, full);
      pen.layer('glow', risen * (0.25 + 0.75 * full), MOON_X, y);
      pen.clipped(litPart(MOON_X, y, lerp(0.16, 1, full)), () => inlaid(pen, 'moon', other, risen, MOON_X, y));
    }
    inlaid(pen, 'far', other);
    inlaid(pen, 'red', other, 1 - night, rocked);
    inlaid(pen, 'night', other, night, rocked);
    if (full > 0) pen.clipped(WATER, () => pen.within(MOON_X, SHORE + 150, 0.6 + 0.05 * Math.sin(clock), 1.5, 0, () => {
      pen.layer('glow', full * 0.5, MOON_X, SHORE + 150);
      pen.layer('glow', full * 0.5, MOON_X, SHORE + 150);
    }));
    leaning(pen, 'smallTrunk', 905, 1640, light, 0);
    leaning(pen, 'smallCrown', 867, 1272, other, Math.sin(clock * 0.7 + 1) * 0.012 + wind);
    inlaid(pen, 'land', light);
    leaning(pen, 'tents', 420, 1640, other, 0);
    leaning(pen, 'trunk', 130, 1700, other, 0);
    leaning(pen, 'crown', 190, 1217, light, Math.sin(clock * 0.6) * 0.012 + wind);
    pen.shade(1100, 400, DARK, DARK, 0, night * 0.4);
    pen.shade(1500, HEIGHT - 1500 + 60, DARK, DARK, night * 0.4, night * 0.4);
  });
};

export const inshiqaqShots = overPages(0, world, ['world'], PAGES);
