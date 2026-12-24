import { ease, HEIGHT, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const HEAP: readonly (readonly [number, number, number, number, number, number, number])[] = [
  [560, 1010, 420, 270, 5, -780, 60],
  [340, 1130, 520, 300, 12, -900, -40],
  [760, 1140, 540, 300, 13, 860, -70],
  [540, 1190, 480, 260, 18, 700, 110],
  [370, 1300, 620, 260, 16, -820, 30],
  [730, 1310, 620, 250, 5, 780, 20],
];
const FAIR = [['c4', 7, 0.6], ['c3', 8, 1.2], ['c0', 15, 2.1], ['c2', 12, 3.2], ['c1', 19, 4]] as const;
const falling = seeded(17);
const DROPS = Array.from({ length: 330 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

function downpour(pen: Pen, clock: number, wind: number, amount: number, from: number, alpha: number) {
  'worklet';
  const near: number[] = [], far: number[] = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const down = (phase + clock * speed * 0.62) % 1, y = from + down * (HEIGHT - from), x = u * 1300 - 110 - down * (120 - wind * 900), l = 70 + speed * 60;
    (first < 0.45 ? near : far).push(x, y, x - l * (0.15 - wind), y + l);
  }
  pen.streaks(far, 2, [226, 236, 238], 0.5 * alpha);
  pen.streaks(near, 3.4, [244, 247, 240], 0.72 * alpha);
}

function flash(clock: number) {
  'worklet';
  const u = clock % 4.2;
  return ease(u / 0.35) * (1 - ease((u - 0.5) / 1.7));
}

const driven: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  FAIR.forEach(([name, speed, phase]) => pen.layer(name, 1, 90 - grown * speed + wind * speed * 40, Math.sin(clock * 0.5 + phase) * 5));
};

const heaped: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  HEAP.forEach(([, , , , , dx, dy], i) => {
    const come = ease((grown - i * 0.55) / 4.6);
    pen.layer(`h${i}`, 1, dx * (1 - come) + Math.sin(clock * 0.4 + i) * 6 + wind * 120, 80 + dy * (1 - come) + Math.sin(clock * 0.5 + i * 1.3) * 4);
  });
};

const rain: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  downpour(pen, clock, wind, ease((grown - 0.6) / 3), 1010, 1);
  pen.layer('back', 1, Math.sin(clock * 0.3) * 10 + wind * 90, 60);
  pen.layer('left', 1, -90 * (1 - ease(grown / 4)) + Math.sin(clock * 0.27) * 12 + wind * 140, 60);
  pen.layer('right', 1, 90 * (1 - ease(grown / 4)) - Math.sin(clock * 0.24) * 12 + wind * 140, 60);
};

const hail: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  pen.layer('white', ease((grown - 3) / 6));
  const falling = ease((grown - 1) / 3);
  for (const [u, phase, speed, first] of DROPS) {
    if (first > falling * 0.75) continue;
    const down = (phase + clock * speed * 0.55) % 1;
    pen.dot(20 + u * 600 - down * (90 - wind * 700), 1180 + down * 600, 3.5 + first * 6, [252, 250, 242], 0.95);
  }
  const drift = Math.sin(clock * 0.25) * 10 + wind * 110;
  pen.layer('peak0', 1, drift);
  pen.layer('peak1', 1, drift * 1.4);
  pen.layer('peak2', 1, drift * 0.7);
};

const lightning: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const lit = flash(clock) * ease(grown / 1.5);
  pen.layer('sky');
  pen.glow(600, 1230, 800, [[255, 236, 190], [190, 200, 230], [90, 120, 180]], [0.75 * lit, 0.32 * lit, 0], [0, 0.4, 1]);
  pen.layer('land');
  downpour(pen, clock, wind, 0.8, 1130, 0.6);
  pen.layer('back', 1, Math.sin(clock * 0.3) * 8 + wind * 90);
  pen.layer('bolt', lit);
  pen.layer('left', 1, Math.sin(clock * 0.27) * 10 + wind * 140);
  pen.layer('right', 1, -Math.sin(clock * 0.24) * 10 + wind * 140);
  pen.glow(600, 1170, 520, [[255, 240, 205], [220, 215, 225], [120, 140, 190]], [0.42 * lit, 0.2 * lit, 0], [0, 0.45, 1]);
};

export const frames = { driven, heaped, rain, hail, lightning };
export const sahabShots = [
  ...overPages(0, driven, ['driven'], [10]),
  ...overPages(1, heaped, ['heaped'], [8]),
  ...overPages(2, rain, ['rain'], [5]),
  ...overPages(3, hail, ['hail'], [9]),
  ...overPages(4, lightning, ['lightning'], [4]),
];
