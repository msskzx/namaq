import { HEIGHT, lerp, seeded, type Frame, type Rgb } from './pen';
import { overPages, since } from './shots';
import { stand } from './stand';

const WELL = 560;
const REACH = 116;
const GROUND = 1130;
const FLOOR = 1790;
const HOLE = [WELL - REACH, GROUND - 10, WELL + REACH, GROUND - 10, WELL + REACH, FLOOR, WELL - REACH, FLOOR];
const ROPE: Rgb = [160, 122, 82];
const SINKING = 11;

const SPRING = 1250;
const REEDS = [[330, 1430, 0.7], [96, 1560, 1.1], [880, 1580, 1], [980, 1720, 1.3], [30, 1800, 1.4]];
const random = seeded(6);
const DRIFT = Array.from({ length: 34 }, () => ({ first: random(), side: (random() - 0.5) * 1.3, speed: 0.6 + random() * 0.7 }));

export function streamMiddle(u: number) {
  'worklet';
  return 610 - 150 * Math.sin(u * 3.2) - 90 * u;
}
export function streamReach(u: number) {
  'worklet';
  return 40 + 330 * u * u + 90 * u;
}
export function streamRun(u: number) {
  'worklet';
  return lerp(SPRING, HEIGHT + 40, u);
}

const well: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const sunk = since(grown, 0, 1.4, 8.6);
  const level = lerp(1300, FLOOR + 14, sunk) + Math.sin(clock * 1.5) * 2.4 * (1 - sunk);
  const bucket = lerp(1185, 1610, since(grown, 0, 2.2, 8.4));
  const sway = Math.sin(clock * 0.9) * 0.02 - wind * 0.5, aside = (bucket - GROUND + 200) * sway;
  pen.layer('land');
  stand(pen, 'trunk', 190, GROUND + 30);
  stand(pen, 'crown', 160, GROUND - 240, 1, 1, Math.sin(clock * 0.7) * 0.016 + wind);
  pen.clipped(HOLE, () => {
    pen.layer('damp');
    stand(pen, 'water', WELL + Math.sin(clock * 0.8) * 6, level);
  });
  pen.layer('stones');
  pen.layer('frame');
  pen.streaks([WELL, GROUND - 176, WELL - aside, bucket - 14], 6, ROPE, 1);
  stand(pen, 'bucket', WELL - aside, bucket, 1, 1, sway);
};

const spring: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('land');
  stand(pen, 'farTrunk', 190, 1360);
  stand(pen, 'farCrown', 224, 1036, 1, 1, Math.sin(clock * 0.7 + 1) * 0.018 + wind);
  pen.layer('stream');
  for (const { first, side, speed } of DRIFT) {
    const u = (first + clock * 0.034 * speed) % 1, reach = streamReach(u);
    stand(pen, 'ripple', streamMiddle(u) + side * reach * 0.62, streamRun(u), 0.75 * Math.sin(Math.PI * u), 0.12 + (reach / 420) * 0.8);
  }
  pen.layer('rocks');
  stand(pen, 'trunk', 960, 1500);
  stand(pen, 'crown', 920, 1500 - 399.6, 1, 1, Math.sin(clock * 0.6) * 0.016 + wind);
  REEDS.forEach(([x, y, size], i) => stand(pen, 'reed', x, y, 1, size, Math.sin(clock * 0.9 + i) * 0.035 + wind * 1.5));
};

export const maeenShots = [...overPages(0, well, ['well'], [SINKING]), ...overPages(1, spring, ['spring'], [8])];
