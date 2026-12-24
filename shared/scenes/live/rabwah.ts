import { clamp, ease, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const HILL = [540, 1926, 640] as const;
export const TREES = [[-0.98, 'leaf', 0.95], [-0.66, 'round', 1.15], [-0.36, 'leaf', 1.15], [0, 'round', 1.45], [0.36, 'leaf', 1.15], [0.66, 'round', 1.15], [0.98, 'leaf', 0.95]] as const;
export const TURNS = 13;
const FEET = TREES.map(([a]) => spot(a));
const falling = seeded(31);
const DROPS = Array.from({ length: 260 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

export function spot(a: number): [number, number] {
  return [HILL[0] + Math.sin(a) * (HILL[2] - 8), HILL[1] - Math.cos(a) * (HILL[2] - 8)];
}

function planted(pen: Pen, clock: number, wind: number, grown: number) {
  'worklet';
  FEET.forEach(([cx, foot], i) => {
    const up = ease((grown + 0.01 - Math.abs(i - 3) * 0.4) / 2.6);
    if (up > 0) pen.within(cx, foot, 0.4 + 0.6 * up, up, Math.sin(clock * 0.7 + i * 1.2) * 0.02 - wind * 0.35, () => pen.layer(`t${i}`));
  });
}

const hill: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('sun', 1, 0, 120 * (1 - ease(grown / 8)));
  pen.layer('mound');
  planted(pen, clock, wind, grown);
};

const downpour: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('c0', 1, Math.sin(clock * 0.2) * 40 + wind * 150);
  pen.layer('c1', 1, -Math.sin(clock * 0.17) * 40 + wind * 190);
  pen.layer('mound');
  planted(pen, clock, wind, 99);
  pen.layer('f0', ease((grown - 3.5) / 2));
  pen.layer('f1', ease((grown - 7) / 2.4));
  const ends: number[] = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > ease(grown / 1.5)) continue;
    const y = 1080 + ((phase + clock * speed * 0.8) % 1) * 830,
      a = u * 1200 - 40 - (y - 1080) * 0.08;
    ends.push(a, y, a - 6 + wind * 70, y + 68);
  }
  pen.streaks(ends, 4, [222, 236, 236], 0.62);
};

const dew: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('c0', 1, Math.sin(clock * 0.16) * 40 + wind * 150);
  pen.layer('mound');
  planted(pen, clock, wind, 99);
  pen.layer('f0');
  pen.layer('f1');
  for (const [u, phase, speed, first] of DROPS) {
    if (first > 0.3) continue;
    const y = 1080 + ((phase + clock * speed * 0.16) % 1) * 800;
    pen.dot(u * 1080 + Math.sin(clock * 0.6 + phase * 9) * 8 + wind * 60, y, 3 + first * 9, [244, 250, 244], 0.8);
  }
};

const garden: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('grove', 1, 0, 30 * (1 - ease(grown / 2.5)));
  pen.layer('w0', 1, Math.sin(clock * 0.45) * 60 + wind * 150, 0);
};

const whirl: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const at = (grown - length * 0.3) / (length * 0.62),
    hit = ease((grown - length * 0.45) / (length * 0.32)),
    cx = -420 + clamp(at) * 1900,
    show = ease(at * 9);
  pen.layer('sky');
  pen.layer('red', ease((grown - length * 0.26) / 5));
  pen.layer('grove');
  pen.layer('burnt', hit);
  pen.layer('w0', 1, Math.sin(clock * 0.45) * 60);
  pen.layer('w1', hit, Math.sin(clock * 0.45) * 60);
  if (show > 0) {
    pen.glow(cx, 1450, 560, [[255, 170, 80], [220, 90, 50], [120, 40, 40]], [0.4 * show, 0.16 * show, 0], [0, 0.45, 1]);
    for (let i = 0; i < TURNS; i++) pen.layer(`v${i}`, show, cx - 540 + Math.sin(clock * 1.5 - i * 0.55) * (12 + i * 4) + wind * 80, 0);
  }
};

const after: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('burnt');
  pen.layer('w1', 1, Math.sin(clock * 0.3) * 24 + wind * 90);
  for (const [u, phase, speed, first] of DROPS) {
    if (first > 0.2) continue;
    const y = 1000 + ((phase + clock * speed * 0.05) % 1) * 700;
    pen.dot(u * 1080 + Math.sin(clock * 0.4 + phase * 9) * 26 + wind * 120, y, 2.5 + first * 12, [214, 204, 194], 0.45);
  }
};

export const frames = { hill, downpour, dew, garden, whirl, after };
export const rabwahShots = [
  ...overPages(0, hill, ['hill'], [8]),
  ...overPages(1, downpour, ['downpour'], [9.5]),
  ...overPages(2, dew, ['dew'], [1]),
  ...overPages(3, garden, ['garden'], [3]),
  ...overPages(4, whirl, ['whirl'], [12]),
  ...overPages(5, after, ['after'], [1]),
];
