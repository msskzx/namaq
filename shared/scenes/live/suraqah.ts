import { clamp, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, startsOf } from './shots';

const LENGTHS = [10.4, 7.3, 6.9, 9.4, 7.7, 9, 6, 5.2, 3.6, 7.7, 9.4, 5.2, 3.9, 6, 6, 7.7, 8.6, 4.8, 7.3, 6.4];
const STARTS = startsOf(LENGTHS);
const END = STARTS[19] + LENGTHS[19];
export const VIEW = { x: 56, y: 858, w: 968, h: 850 };
export const LAND = { length: 9400, horizon: 430, pieces: 4 };
export const PLACES = {
  tents: 8560,
  spear0: 8090,
  spear1: 7480,
  hill: 6960,
  run0: 6760,
  run1: 5990,
  fall: 5760,
  lots: 5420,
  run2: 5130,
  run3: 4140,
  sink: 3860,
  lots2: 3280,
  run4: 3560,
  run5: 2960,
  packs: 2420,
  letter: 1590,
  road: 520,
};
const { tents, spear0, spear1, hill, run0, run1, fall, lots, run2, run3, sink, lots2, run4, run5, packs, letter, road } = PLACES;
export const HOLE = 90;
const FAR = 0.28;
const MIDDLE = 0.6;
const SUN = 0.05;
const TRACK: Rgb = [138, 85, 48];
const TRACK_LIGHT: Rgb = [255, 243, 210];
const SKID: Rgb = [168, 116, 68];
const [, GOLD, CHASE, SEEN, SENT, ROSE, TOOK, RODE, FELL, REACHED, DEFIED, SANK, CALLED, SMOKE, AGAIN, SAFE, FOOD, ASKED, WROTE, LEFT] = STARTS;

const WAY = [
  [0, tents + 60],
  [GOLD, tents + 110],
  [GOLD + 1.6, tents + 190],
  [CHASE, tents + 170],
  [CHASE + 1.6, tents - 20],
  [SEEN + 1.2, tents - 90],
  [SEEN + 3.6, 7700],
  [SENT, 7660],
  [SENT + 1.8, tents - 180],
  [ROSE, tents - 190],
  [ROSE + 3.5, tents - 330],
  [TOOK, spear0 + 20],
  [RODE - 0.4, spear1 - 60],
  [RODE + 0.5, hill - 10],
  [FELL - 0.2, run1 + 30],
  [FELL + 1.2, fall],
  [REACHED - 0.2, fall - 30],
  [REACHED + 1.3, lots + 20],
  [DEFIED, lots - 20],
  [SANK - 0.3, run3 + 30],
  [SANK + 0.9, sink],
  [AGAIN - 0.2, sink - 30],
  [AGAIN + 1.2, lots2],
  [SAFE, lots2 - 120],
  [FOOD, packs + 260],
  [FOOD + 1.4, packs + 20],
  [ASKED + 1, packs - 60],
  [WROTE, letter + 230],
  [WROTE + 1.3, letter],
  [LEFT - 0.2, letter - 40],
  [LEFT + 2.2, road + 60],
  [END + 3, road + 10],
];
const NEAR = [
  [0, 1.12],
  [GOLD, 1.2],
  [GOLD + 1.6, 1.5],
  [CHASE, 1.52],
  [CHASE + 1.6, 1.2],
  [SEEN + 1, 1.22],
  [SEEN + 3.6, 1.12],
  [SENT, 1.14],
  [SENT + 1.8, 1.4],
  [ROSE + 3, 1.45],
  [TOOK, 1.25],
  [RODE, 1.25],
  [RODE + 1, 1.1],
  [FELL, 1.12],
  [FELL + 1, 1.3],
  [REACHED + 1.5, 1.4],
  [DEFIED, 1.4],
  [DEFIED + 1.4, 1.12],
  [SANK - 0.2, 1.12],
  [SANK + 1.4, 1.42],
  [SMOKE, 1.36],
  [SMOKE + 2, 1.12],
  [AGAIN, 1.12],
  [AGAIN + 1.5, 1.34],
  [SAFE + 1, 1.16],
  [FOOD, 1.18],
  [FOOD + 1.6, 1.4],
  [ASKED, 1.4],
  [WROTE, 1.3],
  [WROTE + 1.5, 1.5],
  [LEFT - 0.2, 1.46],
  [LEFT + 2.4, 1.14],
  [END + 3, 1.12],
];
const slope = (j: number) => {
  const [from, here, to] = [WAY[Math.max(0, j - 1)], WAY[j], WAY[Math.min(WAY.length - 1, j + 1)]];
  const before = j > 0 ? (here[1] - from[1]) / (here[0] - from[0]) : 0,
    after = j < WAY.length - 1 ? (to[1] - here[1]) / (to[0] - here[0]) : 0;
  return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
};
const SLOPES = WAY.map((_, j) => slope(j));

const gallop = (from: number, to: number) => {
  const random = seeded(from);
  return Array.from({ length: Math.ceil((from - to) / 88) }, (_, i) => {
    const at = from - i * 88;
    return [
      [0, 0],
      [34, 26],
      [70, 6],
      [104, 34],
    ]
      .slice(0, i % 2 ? 2 : 4)
      .map(([back, side]) => ({ at: at - back, y: LAND.horizon + 262 + side + Math.sin(at * 0.004) * 26 + (random() - 0.5) * 8 }));
  }).flat();
};
const HOOVES = [...gallop(run0, run1), ...gallop(run2, run3), ...gallop(run4, run5)];
const smoking = seeded(44);
const PUFFS = 46;
const SMOKES = Array.from({ length: PUFFS }, () => ({ aside: smoking() - 0.5, kind: Math.floor(smoking() * 2) }));

function viewed(t: number) {
  'worklet';
  let i = 0;
  while (i < WAY.length - 2 && t >= WAY[i + 1][0]) i++;
  const [from, p] = WAY[i],
    [to, q] = WAY[i + 1],
    span = to - from,
    u = clamp((t - from) / span),
    u2 = u * u,
    u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * span * SLOPES[i] + (-2 * u3 + 3 * u2) * q + (u3 - u2) * span * SLOPES[i + 1];
}

function nearness(t: number) {
  'worklet';
  let i = 0;
  while (i < NEAR.length - 2 && t >= NEAR[i + 1][0]) i++;
  return lerp(NEAR[i][1], NEAR[i + 1][1], ease((t - NEAR[i][0]) / (NEAR[i + 1][0] - NEAR[i][0])));
}

function ridden(t: number) {
  'worklet';
  if (t < RODE + 0.3) return run0 + 99;
  if (t < FELL + 0.1) return lerp(run0, run1 - 110, ease((t - RODE - 0.3) / (FELL - RODE - 0.2)));
  if (t < DEFIED + 0.2) return run1 - 110;
  if (t < SANK) return lerp(run2 + 60, run3 - 110, ease((t - DEFIED - 0.2) / (SANK - DEFIED - 0.3)));
  if (t < AGAIN + 1.6) return run3 - 110;
  return lerp(run4, run5 - 110, ease((t - AGAIN - 1.6) / (SAFE - AGAIN - 1.4)));
}

function spear(pen: Pen, x: number, y: number, turn: number, size: number, alpha: number) {
  'worklet';
  pen.turned(x, y, turn, size, () => pen.layer('spear', alpha, x, y));
}

function drawLots(pen: Pen, x: number, y: number, t: number) {
  'worklet';
  if (t < 0) return;
  for (let i = 0; i < 3; i++) {
    const [late, aside, turn] = i === 0 ? [0, -60, 0.25] : i === 1 ? [0.3, 20, -0.12] : [0.6, 96, 0.5];
    const thrown = 1 - Math.pow(1 - clamp((t - late) / 0.6), 3),
      ax = x - 190 + aside,
      ay = y + i * 24 - (1 - thrown) * 46;
    if (thrown > 0) pen.turned(ax, ay, turn + (1 - thrown) * 0.5, 1, () => pen.layer(`arrow${i}`, clamp(thrown * 2), ax, ay));
  }
}

const scroll: Frame = (pen, { grown: t, clock, wind }) => {
  'worklet';
  const { x: left, y: top, w, h } = VIEW,
    middle = clamp(viewed(t) - wind * 60, w / 2, LAND.length - w / 2),
    from = middle - w / 2,
    near = nearness(t);
  const ground = top + LAND.horizon,
    fx = left + w / 2,
    fy = ground + lerp(0, 250, clamp((near - 1.1) / 0.4) * 0.8 + 0.2),
    on = (at: number) => {
      'worklet';
      return left + at - from;
    };
  pen.layer('paper');
  pen.clipped([left, top, left + w, top, left + w, top + h, left, top + h], () =>
    pen.within(fx, fy, near, near, 0, () => {
      pen.layer('far', 1, -from * FAR);
      pen.layer('sun', 1, lerp(640, 330, t / END) - from * SUN);
      for (let i = 0; i < LAND.pieces; i++) pen.layer(`middle${i}`, 1, -from * MIDDLE);
      for (let i = 0; i < LAND.pieces; i++) pen.layer(`ground${i}`, 1, -from);

      if (t > TOOK - 0.6 && t < FELL) {
        const drag = t < TOOK ? 0 : ease((t - TOOK - 0.5) / (RODE - TOOK - 0.9)),
          tip = lerp(spear0, spear1, drag),
          track: number[] = [],
          light: number[] = [];
        for (let at = spear0; at - 14 >= tip; at -= 14) {
          const y0 = ground + 300 + Math.sin(at * 0.012) * 9,
            y1 = ground + 300 + Math.sin((at - 14) * 0.012) * 9;
          track.push(on(at), y0, on(at - 14), y1);
          light.push(on(at), y0 + 4, on(at - 14), y1 + 4);
        }
        if (track.length) {
          pen.streaks(track, 5, TRACK, 1);
          pen.streaks(light, 2, TRACK_LIGHT, 0.7);
        }
        spear(
          pen,
          on(tip),
          ground + 300 + Math.sin(tip * 0.012) * 9,
          -0.13 + Math.sin(clock * 4) * (drag > 0 && drag < 1 ? 0.004 : 0),
          1,
          clamp((t - TOOK + 0.6) / 0.5),
        );
      }

      const ahead = ridden(t);
      for (const { at, y } of HOOVES) {
        if (at > from - 60 && at < from + w + 60 && at > ahead) pen.layer('hoof', clamp((at - ahead) / 30), on(at), top + y);
      }

      const thrown = ease((t - FELL - 0.1) / 0.8);
      if (thrown > 0 && t < SANK) {
        for (let row = 0; row < 2; row++) {
          const skid: number[] = [];
          for (let i = 0; i < Math.floor(20 * thrown); i++)
            skid.push(
              on(fall + 170 - i * 12.5),
              ground + 268 + row * 30 + Math.sin(i / 4) * 10,
              on(fall + 157.5 - i * 12.5),
              ground + 268 + row * 30 + Math.sin((i + 1) / 4) * 10,
            );
          if (skid.length) pen.streaks(skid, 9, SKID, 1);
        }
        spear(pen, on(fall - 150), ground + 212 - (1 - thrown) * 30, 0.1, 0.875, thrown);
      }
      drawLots(pen, on(lots), ground + 282, t - REACHED - 1.5);
      drawLots(pen, on(lots2 + 40), ground + 290, t - AGAIN - 0.7);

      const sunk = ease((t - SANK - 0.7) / 1.3),
        deeper = ease((t - CALLED - 0.6) / 1.4),
        hole = (74 * sunk + 16 * deeper) / HOLE;
      if (sunk > 0)
        for (const [aside, y] of [
          [-54, 262],
          [62, 288],
        ])
          pen.within(on(sink + aside), ground + y, hole, hole, 0, () => pen.layer('hole', 1, on(sink + aside), ground + y));
    }),
  );
  pen.layer('frame');

  const risen = t - SMOKE - 0.4,
    cleared = ease((t - AGAIN) / 1.4);
  if (risen <= 0 || cleared >= 1) return;
  const toX = (at: number) => {
      'worklet';
      return fx + (on(at) - fx) * near;
    },
    toY = (y: number) => {
      'worklet';
      return fy + (ground + y - fy) * near;
    };
  pen.clipped([left + 6, 712, left + w - 6, 712, left + w - 6, top + h - 6, left + 6, top + h - 6], () =>
    SMOKES.forEach(({ aside, kind }, i) => {
      const high = 1 - i / (PUFFS - 1),
        age = risen - (1 - high) * 0.5 - high * 0.15;
      if (age < 0) return;
      const up = 1 - Math.exp(-age * (0.75 + 0.25 * high)),
        size = lerp(0.16, 0.42 + 0.62 * high, up);
      const x =
        lerp(toX(sink + (i % 2 ? 62 : -54)), toX(sink + 4) + aside * 250 * high - 60 * high, up) + Math.sin(clock * 0.7 + i * 1.9) * 12 * up + wind * 90 * up;
      const y = lerp(toY(262), lerp(toY(250), 862, high), up);
      pen.turned(x, y, Math.sin(i * 2.1) * 0.5 + Math.sin(clock * 0.4 + i) * 0.08, size, () =>
        pen.layer(`puff${(i * 3 + kind) % 4}`, clamp(age * 4) * (1 - cleared), x, y),
      );
    }),
  );
};

export const suraqahShots = overPages(0, scroll, ['scroll'], LENGTHS);
