import shape from './wadiRivers.json';
import { ease, HEIGHT, lerp, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

const { horizon: HORIZON, rivers: RIVERS } = shape;
const KNOTS = RIVERS[0].centre.length - 1;
const MIDDLE = 540;
const BANKS = 1.5;
const TONGUE = 16;
const FIRE = [452, 1590] as const;
const FOAM_REACH = 0.06;
const FOAM_SPEED = 0.11;
const random = seeded(29);
const DROPS = Array.from({ length: 220 }, () => ({ across: random(), phase: random(), speed: 0.8 + random() * 0.5, first: random() }));
const THREADS = RIVERS.flatMap((_, river) => Array.from({ length: river ? 46 : 16 }, () => ({ river, across: random() * 1.7 - 0.85, phase: random(), speed: 0.8 + random() * 0.4 })));
const EMBERS = Array.from({ length: 14 }, () => ({ side: random() * 60 - 30, phase: random(), speed: 0.7 + random() * 0.6 }));

const rowOf = (depth: number) => {
  'worklet';
  return HORIZON + depth * (HEIGHT - HORIZON);
};

function placeOn(river: number, depth: number, across: number) {
  'worklet';
  const { centre, width } = RIVERS[river], at = Math.min(KNOTS - 1, Math.floor(depth * KNOTS)), part = depth * KNOTS - at;
  return lerp(centre[at], centre[at + 1], part) + (across * lerp(width[at], width[at + 1], part)) / 2;
}

function tongue(river: number, reach: number, across: number) {
  'worklet';
  const edge: number[] = [];
  for (let i = 1; i < TONGUE; i++) {
    const at = (2 * i) / TONGUE - 1, depth = Math.min(1, reach + reach * (0.2 * (1 - at * at) + 0.035 * Math.sin(at * 11 + river * 2)));
    edge.push(placeOn(river, depth, at * across), rowOf(depth));
  }
  return edge;
}

function along(pen: Pen, reach: number, across: number, paint: () => void) {
  'worklet';
  if (reach <= 0) return;
  for (let river = 0; river < RIVERS.length; river++) {
    const left: number[] = [], right: number[] = [];
    for (let i = 0; i <= KNOTS; i++) {
      const depth = Math.min(reach, i / KNOTS), y = rowOf(depth);
      left.push(placeOn(river, depth, -across), y);
      right.unshift(placeOn(river, depth, across), y);
      if (depth === reach) break;
    }
    pen.clipped([...left, ...(reach < 1 ? tongue(river, reach, across) : []), ...right], paint);
  }
}

function flow(pen: Pen, clock: number, alpha: number) {
  'worklet';
  const far: number[] = [], near: number[] = [];
  for (const { river, across, phase, speed } of THREADS) {
    const run = (phase + clock * speed * 0.09) % 1, from = run ** 1.7, to = Math.min(1, from + 0.012 + from * 0.05);
    (from < 0.35 ? far : near).push(placeOn(river, from, across), rowOf(from), placeOn(river, to, across), rowOf(to));
  }
  pen.streaks(far, 1.6, [214, 226, 222], alpha);
  pen.streaks(near, 3.4, [204, 222, 222], alpha * 0.8);
}

function rainfall(pen: Pen, clock: number, wind: number, amount: number) {
  'worklet';
  const ends: number[] = [];
  for (const { across, phase, speed, first } of DROPS) {
    if (first > amount) continue;
    const down = (phase + clock * speed * 0.6) % 1, x = across * 1240 - 60 - down * (90 - wind * 700), y = 1060 + down * 860;
    ends.push(x, y, x - 5 + wind * 60, y + 46);
  }
  pen.streaks(ends, 2, [196, 208, 212], 0.34);
}

function floating(pen: Pen, name: string, clock: number, reach: number, alpha: number) {
  'worklet';
  along(pen, reach, 1, () => {
    for (const half of [0, 0.5]) {
      const run = (clock * FOAM_SPEED + half) % 1, size = 1 + FOAM_REACH * run;
      pen.within(MIDDLE, HORIZON, size, size, 0, () => pen.layer(name, alpha * Math.min(1, 2 - Math.abs(4 * run - 2))));
    }
  });
}

const dry: Frame = pen => {
  'worklet';
  pen.layer('dry');
};

const filling: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const come = ease((grown - 0.6) / 4.4);
  pen.layer('dry');
  along(pen, come, BANKS, () => pen.layer('storm'));
  pen.layer('storm', ease((grown - 2) / 3.4));
  flow(pen, clock, 0.24 * ease((grown - 4) / 2));
  rainfall(pen, clock, wind, ease(grown / 2.5));
};

const raining: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('storm');
  flow(pen, clock, 0.24);
  rainfall(pen, clock, wind, 1);
};

const torrent: Frame = (pen, { clock, grown }) => {
  'worklet';
  pen.layer('day');
  flow(pen, clock, 0.2);
  floating(pen, 'foam', clock, ease((grown + 0.5) / 3.2), ease((grown + 0.4) / 4.8));
};

const furnace: Frame = (pen, { clock, grown }) => {
  'worklet';
  const lit = ease((grown + 0.5) / 2.5), flicker = 0.05 * Math.sin(clock * 6.1) + 0.04 * Math.sin(clock * 9.7);
  pen.layer('dusk');
  pen.layer('fire');
  pen.glow(FIRE[0], FIRE[1], 230, [[255, 176, 84], [214, 98, 40], [120, 40, 20]], [lit * (0.3 + flicker), lit * (0.12 + flicker / 2), 0], [0, 0.4, 1]);
  for (const { side, phase, speed } of EMBERS) {
    const up = (phase + clock * speed * 0.22) % 1;
    pen.dot(FIRE[0] + side + Math.sin(clock + phase * 9) * 10 * up, FIRE[1] + 26 - up * 150, 2.4 * (1 - up) + 0.8, [240, 160, 80], lit * 0.75 * (1 - up));
  }
};

const mixed: Frame = (pen, { clock }) => {
  'worklet';
  pen.layer('day');
  flow(pen, clock, 0.22);
  floating(pen, 'part', clock, 1, 1);
};

const cast: Frame = (pen, { clock, grown }) => {
  'worklet';
  const out = ease((grown - 0.5) / 4.5);
  pen.layer('day');
  flow(pen, clock, 0.22);
  floating(pen, 'part', clock, 1, 1 - out);
  pen.layer('shore', out);
};

const greening: Frame = (pen, { clock, grown }) => {
  'worklet';
  pen.layer('day');
  pen.layer('green', ease((grown - 0.3) / 4.6));
  flow(pen, clock, 0.26);
};

const clear: Frame = (pen, { clock }) => {
  'worklet';
  pen.layer('green');
  flow(pen, clock, 0.26);
};

export const wadiShots = [
  ...overPages(0, dry, ['dry'], [0, 0]),
  ...overPages(1, filling, ['dry', 'storm'], [6]),
  ...overPages(2, torrent, ['day', 'foam'], [4.5]),
  ...overPages(3, furnace, ['dusk', 'fire'], [3]),
  ...overPages(4, mixed, ['day', 'part'], [0]),
  ...overPages(5, cast, ['day', 'part', 'shore'], [5.5]),
  ...overPages(6, greening, ['day', 'green'], [5]),
  ...overPages(7, raining, ['storm'], [0]),
  { ...overPages(2, torrent, ['day', 'foam'], [0])[0], begin: 4.5 },
  ...overPages(8, clear, ['green'], [0]),
];
