import { clamp, ease, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords, overPages, shaded, since, startsOf } from './shots';

const NIGHT: Rgb = [7, 7, 9];
const GLOW: Rgb = [226, 170, 100];
const LIGHT: Rgb = [255, 230, 180];
const DUST: Rgb = [216, 201, 174];
const DARK: Rgb = [5, 3, 3];
const EDGE: Rgb = [225, 205, 175];
const WOOD: Rgb = [255, 200, 125];
const STAR: Rgb = [255, 243, 214];

type Box = readonly [number, number, number, number];
type Mote = { x: number; y: number; size: number; phase: number; fall: number };
const motes = (count: number, seed: number, [x, y, w, h]: Box): Mote[] => {
  const random = seeded(seed);
  return Array.from({ length: count }, () => ({ x: x + random() * w, y: y + random() * h, size: 1.2 + random() * 2.4, phase: random() * 7, fall: 6 + random() * 12 }));
};
const SHOP: Box = [0, 900, 1080, 700], HALL: Box = [0, 820, 900, 800], ROOM: Box = [60, 740, 960, 880];
const SHOP_MOTES = motes(36, 14, SHOP), HALL_MOTES = motes(50, 24, HALL), ROOM_MOTES = motes(50, 34, ROOM);

function through(pen: Pen, name: string, size: number, x: number, y: number, dx = 0, alpha = 1) {
  'worklet';
  if (alpha > 0) pen.within(x, y, size, size, 0, () => pen.layer(name, alpha, dx / size));
}

function floating(pen: Pen, set: Mote[], [, top, , height]: Box, clock: number, alpha: number, wind: number) {
  'worklet';
  for (const { x, y, size, phase, fall } of set) {
    const at = top + ((y - top + clock * fall) % height);
    pen.dot(x + Math.sin(clock * 0.5 + phase) * 10 + wind * 500, at, size, LIGHT, alpha * (0.5 + 0.25 * Math.sin(clock * 0.8 + phase)));
  }
}

const STARS = (() => {
  const random = seeded(21);
  return Array.from({ length: 110 }, () => ({ x: random() * WIDTH, y: random() * 980, size: 0.9 + random() * random() * 2.6, phase: random() * 6 }));
})();

function outside(pen: Pen, zoom: number, clock: number, wind: number, stars: number) {
  'worklet';
  const at = (share: number) => 1 + (zoom - 1) * share;
  through(pen, 'sky', at(0.25), 540, 1330);
  if (stars > 0) for (const { x, y, size, phase } of STARS) {
    if (clearOfWords({ y })) pen.dot(x, y, size, STAR, stars * (0.45 + 0.4 * Math.sin(clock * 1.1 + phase)) * clamp((1050 - y) / 500));
  }
  through(pen, 'hills', at(0.4), 540, 1330);
  through(pen, 'back', at(0.6), 540, 1330);
  through(pen, 'mosque', zoom, 540, 1330);
  pen.turned(930, 2020, Math.sin(clock * 0.9) * 0.006 + wind * 0.25, 1, () => through(pen, 'near', at(1.7), 540, 1330));
}

const dusk: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  outside(pen, lerp(1, 1.13, ease(grown / length)), clock, wind, 0);
};

const dawn: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const zoom = lerp(1.42, 1, ease(grown / length));
  outside(pen, zoom, clock, wind, 1);
  pen.glow(540 + 2 * zoom, 1330, 210 * zoom, [GLOW, GLOW], [0.17 + 0.03 * Math.sin(clock * 1.3), 0], [0, 1]);
};

const SHOP_LENGTHS = [5, 4, 5.4];
const [, AGREED, MADE] = startsOf(SHOP_LENGTHS);
const STEPS = 12;

const workshop: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const moved = since(grown, MADE, 0, 1.5);
  const zoom = lerp(lerp(1, 1.13, since(grown, AGREED, 0, 3.6)), 1.06, moved);
  const seen = lerp(lerp(905, 870, clamp(grown / MADE)), 75, moved);
  const at = (name: string, share: number) => through(pen, name, 1 + (zoom - 1) * share, 540, 1470, 110 - seen * share);
  at('sky', 0.12);
  at('palms', 0.45);
  at('wall', 1);
  at('floor', 1);
  at('props', 1);
  const built = grown - MADE - 0.7;
  if (built > 0) pen.within(540, 1470, zoom, zoom, 0, () => {
    pen.layer('shadow', ease((built - 0.2) / 2.2) * 0.8, -seen);
    for (let i = 0; i < STEPS; i++) {
      const since0 = built - i * 0.165;
      if (since0 < 0) continue;
      const p = 1 - Math.pow(1 - clamp(since0 / 0.62), 3), lift = Math.sin(Math.PI * clamp(since0 / 0.62)) * 120 * (1 - p);
      const settled = Math.sin(clamp((since0 - 0.62) / 0.22) * Math.PI) * 3;
      pen.layer(`step${i}`, clamp(since0 / 0.16), -seen + 700 * (1 - p), -140 * (1 - p) - lift + settled);
    }
  });
  floating(pen, SHOP_MOTES, SHOP, clock, 0.45, wind);
};

const friday: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const p = ease(grown / length), zoom = lerp(1.02, 1.1, p), later = ease((grown - 0.5) / 2.6);
  const at = (name: string, share: number, alpha = 1) => through(pen, name, 1 + (zoom - 1) * share, 700, 1300, lerp(26, -10, p) * share, alpha);
  at('noon', 0.6);
  at('later', 0.6, later);
  at('floor', 0.9);
  at('back', 0.75);
  at('minbar', 1.1);
  const beam = lerp(620, 130, later) - 250, sway = wind * 200;
  for (let k = 0; k < 5; k++) pen.shape([beam + 190 + k * 14, 600, beam + 400 - k * 14, 600, beam + 610 + sway - k * 30, 1690, beam + 110 + sway + k * 30, 1690], WOOD, 0.035);
  at('unlit', 1.3);
  at('lit', 1.3, 1 - later);
  at('roof', 1.2);
  floating(pen, HALL_MOTES, HALL, clock, 0.6, wind);
};

const TRUNK_LENGTHS = [5, 4.6, 6];
const [, HELD, QUIET] = startsOf(TRUNK_LENGTHS);
const { CRACK, BRANCHES } = (() => {
  const random = seeded(77), CRACK: number[][] = [];
  let x = 0;
  for (let y = 1530; y >= 770; y -= 24) {
    x = (x + (random() - 0.5) * 34) * 0.93;
    CRACK.push([530 + x + (1530 - y) * 0.03, y, 0.35 + random() * 0.65]);
  }
  const BRANCHES = [[7, -1, 5], [14, 1, 6], [21, -1, 5], [26, 1, 4]].map(([from, side, count]) => {
    const points = [CRACK[from].slice(0, 2)];
    for (let k = 0; k < count; k++) points.push([points[k][0] + side * (12 + random() * 16), points[k][1] - 10 - random() * 22]);
    return { from, points };
  });
  return { CRACK, BRANCHES };
})();
const GRAINS = (() => {
  const random = seeded(78);
  return Array.from({ length: 80 }, () => ({ x: 90 + random() * 900, at: 0.6 + random() * 3.6, size: 1.5 + random() * 3.6, speed: 80 + random() * 110, phase: random() * 7 }));
})();

function crack(pen: Pen, up: number, wide: number, dx: number) {
  'worklet';
  const last = Math.floor(up * (CRACK.length - 1));
  if (last < 1 || wide <= 0.05) return;
  const left: number[] = [], right: number[] = [], edge: number[] = [];
  for (let i = 0; i <= last; i++) {
    const [x, y, share] = CRACK[i], half = wide * share * Math.sin(Math.PI * clamp((i + 0.7) / (last + 1.4))) + 0.6;
    left.push(x - half + dx, y);
    right.unshift(x + half * 0.8 + dx, y + 5);
    if (i) edge.push(edge.length ? edge[edge.length - 2] : CRACK[0][0] + dx, edge.length ? edge[edge.length - 1] : CRACK[0][1] + 5, x + half * 0.8 + dx, y + 5);
  }
  for (const { from, points } of BRANCHES) {
    const grown = clamp((last - from) / 5), ends: number[] = [];
    for (let i = 1; i < points.length; i++) if (i / (points.length - 1) <= grown) ends.push(points[i - 1][0] + dx, points[i - 1][1], points[i][0] + dx, points[i][1]);
    if (ends.length) pen.streaks(ends, Math.max(0.6, wide * 0.32), DARK, 1);
  }
  pen.shape([...left, ...right], DARK, 1);
  pen.streaks(edge, 2.4, EDGE, 0.5 * clamp(wide / 4));
}

const trunk: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const warm = since(grown, HELD, 0.1, 2.6), quiet = since(grown, QUIET, 0, 4.5);
  const shaken = grown < HELD ? ease((grown - 0.3) / 2.4) : (1 - 0.55 * since(grown, HELD, 0, 3)) * (1 - quiet);
  const slow = 1 - 0.3 * warm;
  const shake = (Math.sin(clock * 19 * slow) * 0.6 + Math.sin(clock * 31 * slow + 1) * 0.4) * 4.2 * shaken + wind * 30;
  const zoom = grown < HELD ? lerp(1, 1.1, ease(grown / HELD)) : lerp(1.1, 1.02, since(grown, HELD, 0, 7));
  const at = (name: string, share: number, dx: number, alpha = 1) => through(pen, name, 1 + (zoom - 1) * share, 540, 1150, dx, alpha);
  at('wall', 0.6, 0);
  at('warmWall', 0.6, 0, warm);
  at('cold', 1.1, shake);
  at('warm', 1.1, shake, warm);
  const size = 1 + (zoom - 1) * 1.1;
  pen.within(540, 1150, size, size, 0, () => crack(pen, ease((grown - 0.6) / 3.2), 3 + 10 * ease((grown - 0.6) / 3.4) - 13 * since(grown, HELD, 0.2, 2.8), shake));
  at('roof', 1.2, shake * 0.35);
  for (const { x, at: from, size: grain, speed, phase } of GRAINS) {
    const s = grown - from;
    if (s < 0 || s > 4) continue;
    const y = 628 + s * speed + s * s * 34;
    pen.dot(x + Math.sin(s * 2 + phase) * 7, y, grain, DUST, 0.55 * clamp(s * 3) * clamp((1500 - y) / 300));
  }
  floating(pen, ROOM_MOTES, ROOM, clock, 0.75 * warm, wind);
};

export const jidhShots = [
  ...shaded(overPages(0, dusk, ['dusk'], [5]), NIGHT, 0.65),
  ...shaded(overPages(1, workshop, ['workshop'], SHOP_LENGTHS), NIGHT, 1),
  ...shaded(overPages(2, friday, ['friday'], [5]), NIGHT, 1),
  ...shaded(overPages(3, trunk, ['trunk'], TRUNK_LENGTHS), NIGHT, 1),
  ...shaded(overPages(4, dawn, ['dawn'], [6]), NIGHT, 0.65),
];
