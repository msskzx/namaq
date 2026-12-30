import { ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Rgb } from './pen';
import { overPages } from './shots';
import { stand } from './stand';

const STAR: Rgb = [255, 244, 216];
const MOON = { x: 190, y: 1050 };
const PAIRED = [9, 8, 8];
const EVENING = PAIRED.reduce((sum, length) => sum + length, 1);

const HILLS = 1080;
export function riverMiddle(u: number) {
  'worklet';
  return 640 - 330 * Math.sin(u * 3.1) * (1 - u * 0.55) - 160 * u;
}
export function riverReach(u: number) {
  'worklet';
  return 6 + 30 * u + 205 * u * u;
}
export function riverRun(u: number) {
  'worklet';
  return lerp(HILLS + 66, HEIGHT + 30, Math.pow(u, 1.25));
}

const glinting = seeded(12);
const GLINTS = Array.from({ length: 26 }, () => ({ first: glinting(), side: (glinting() - 0.5) * 1.2 }));
const starry = seeded(4);
const STARS = Array.from({ length: 34 }, () => ({ x: starry() * 620, y: 860 + starry() * 330, radius: 2 + starry() * 3.4, spare: starry() }))
  .filter(({ x, y }) => Math.hypot(x - MOON.x, y - MOON.y) > 110);

function passing(from: number, gone: number, wide: number) {
  'worklet';
  const whole = WIDTH + wide * 2;
  return ((((from + wide + gone) % whole) + whole) % whole) - wide;
}

const sky: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('night');
  for (let i = 0; i < 3; i++) pen.layer(`glow${i}`, 0.62 + 0.38 * Math.sin(clock * (0.7 + i * 0.16) + i * 2.1 + wind * 20));
  pen.layer('lands');
};

const plain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const blown = clock + grown + wind * 12;
  pen.layer('sky');
  stand(pen, 'small', passing(250, blown * 4, 260), 955, 1, 0.8);
  stand(pen, 'large', passing(700, blown * 6, 260), 890);
  pen.layer('land');
  stand(pen, 'shadow', passing(50, blown * 20, 620), 1340);
  pen.within(passing(800, blown * 30, 620), 1690, 1.33, 1.3, 0, () => pen.layer('shadow', 1, passing(800, blown * 30, 620), 1690));
  for (const { first, side } of GLINTS) {
    const u = (first + clock * 0.022) % 1;
    stand(pen, 'glint', riverMiddle(u) + side * riverReach(u) * 0.6, riverRun(u), 0.85 * Math.sin(u * Math.PI), 0.16 + u * 1.1);
  }
};

const pairs: Frame = (pen, { grown, clock }) => {
  'worklet';
  const evening = ease(grown / EVENING);
  pen.layer('sky');
  STARS.forEach(({ x, y, radius }, i) => pen.dot(x, y, radius, STAR, (0.3 + 0.6 * evening) * (0.7 + 0.3 * Math.sin(clock * 0.9 + i)) * (1 - x / 900)));
  pen.layer('halo', 0.5 + 0.5 * evening);
  stand(pen, 'moon', MOON.x, MOON.y, 0.6 + 0.4 * evening, 1, 0.35);
  stand(pen, 'sun', 880, 1130 + evening * 130);
  pen.layer('far');
  pen.layer('table');
  pen.layer('dates');
  pen.layer('lemons');
};

export const farshShots = [...overPages(0, sky, ['sky'], [6]), ...overPages(1, plain, ['plain'], [8]), ...overPages(2, pairs, ['pairs'], PAIRED)];
