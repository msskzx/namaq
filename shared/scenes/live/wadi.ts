import { ease, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const CUTS = 7;
export const FOAMS = [
  [120, 1300, 0.8, 3],
  [420, 1390, 1.15, 5],
  [760, 1320, 0.9, 7],
  [1010, 1450, 1.3, 9],
  [240, 1510, 1.35, 11],
  [640, 1560, 1.5, 13],
  [1290, 1330, 0.95, 15],
] as const;
const ASHORE = [80, 250, 420, 620, 690, 880, 1010];
export const POT = [540, 1330] as const;
export const FLAMES = [[222, 1800, 170, 470], [858, 1800, 170, 500], [380, 1810, 230, 300], [700, 1810, 230, 300], [545, 1815, 200, 210]] as const;
export const SLAG = Array.from({ length: 11 }, (_, i) => {
  const a = i * 2.4, s = 0.24 * Math.sqrt(i + 0.4);
  return [POT[0] + Math.cos(a) * s * 300, POT[1] + Math.sin(a) * s * 74, 44 + ((i * 17) % 20), a];
});
const TREES = [['t2', 690, 1370], ['t0', 150, 1440], ['t1', 905, 1430]] as const;
const SKIMMED = 14.9;
const falling = seeded(29);
const DROPS = Array.from({ length: 260 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

function shimmer(pen: Pen, clock: number) {
  'worklet';
  pen.layer('a');
  pen.layer('b', 0.5 + 0.5 * Math.sin(clock * 0.9));
}

function rainfall(pen: Pen, clock: number, wind: number, amount: number) {
  'worklet';
  const ends: number[] = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const down = (phase + clock * speed * 0.6) % 1, x = u * 1240 - 60 - down * (90 - wind * 700), y = 880 + down * 1040;
    ends.push(x, y, x - 6 + wind * 60, y + 62);
  }
  pen.streaks(ends, 2.6, [226, 236, 238], 0.5);
}

const valleys: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  for (let i = 0; i < CUTS; i++) {
    const come = ease((grown - 2 - i * 0.7) / 1.6),
      lap = 0.94 + 0.06 * Math.sin(clock * 1.3 - i);
    pen.layer(`b${i}`, come * lap);
    pen.layer(`s${i}`, come * lap);
  }
  rainfall(pen, clock, wind, ease(grown / 2.5));
};

const torrent: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  shimmer(pen, clock);
  pen.layer('back');
  FOAMS.forEach(([a, , s], i) => {
    const at = ((a + 360 + clock * (38 + s * 22) + wind * 300) % 1800) - 360;
    pen.layer(`f${i}`, 1, at - a, Math.sin(clock * 0.9 + i * 1.7) * 7);
  });
  pen.layer('front');
  rainfall(pen, clock, wind, 0.55);
};

const furnace: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.glow(540, 1640, 760, [[255, 170, 70], [220, 90, 40], [120, 40, 30]], [0.5 + 0.06 * Math.sin(clock * 1.4), 0.2, 0], [0, 0.45, 1]);
  pen.layer('floor');
  FLAMES.forEach(([cx, foot], i) => pen.within(cx, foot, 1, 0.92 + 0.12 * Math.sin(clock * 1.5 + i * 2), Math.sin(clock * 1.1 + i) * 0.05 - wind, () => pen.layer(`l${i}`)));
  pen.layer('pot');
  pen.layer('melt');
  pen.layer('melt2', 0.5 + 0.5 * Math.sin(clock * 0.8));
  const aside = ease((grown - SKIMMED) / 5);
  SLAG.forEach(([a, b, , q], i) => {
    const rise = ease((grown - 1.5 - i * 0.35) / 1.6),
      tx = POT[0] + Math.cos(q) * 262,
      ty = POT[1] + Math.sin(q) * 62;
    pen.layer(`d${i}`, rise, (tx - a) * aside + Math.sin(clock * 0.5 + i) * 5, (ty - b) * aside + Math.sin(clock * 0.8 + i * 1.6) * 2.5);
  });
};

const cast: Frame = (pen, { clock, grown }) => {
  'worklet';
  const out = ease((grown - 0.6) / 6);
  pen.layer('sky');
  shimmer(pen, clock);
  pen.layer('back');
  const thrown = (up: number) =>
    FOAMS.forEach(([a, b, s], i) => {
      if (i % 2 !== up) return;
      const to = up ? 1262 - s * 24 : 1742 + s * 22,
        along = ASHORE[i];
      pen.within(along, to, 1 - out * 0.35, 1 - out * 0.45, 0, () => pen.layer(`f${i}`, 1 - 0.12 * out, (along - a) * (0.35 + 0.65 * out), (to - b) * out + Math.sin(clock * 0.9 + i) * 6 * (1 - out)));
    });
  thrown(1);
  pen.layer('front');
  thrown(0);
};

const stays: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('back');
  shimmer(pen, clock);
  const sway = Math.sin(clock * 0.6) * 0.012 - wind * 0.3;
  TREES.forEach(([name, a, b]) => pen.within(a, b, 1, 1, sway, () => pen.layer(name)));
  pen.layer('front');
};

export const frames = { valleys, torrent, furnace, cast, stays };
export const wadiShots = [
  ...overPages(0, valleys, ['valleys'], [8]),
  ...overPages(1, torrent, ['torrent'], [1]),
  ...overPages(2, furnace, ['furnace'], [16.5, 8]),
  ...overPages(3, cast, ['cast'], [7]),
  ...overPages(4, stays, ['stays'], [1]),
];
