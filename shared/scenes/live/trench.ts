import { clamp, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, shaded, since, startsOf } from './shots';

const LENGTHS = {
  dig: [7.5, 3.9, 6],
  days: [5.6],
  strike: [5.6],
  house: [9.8],
  grain: [3.3, 4.8],
  pot: [6.9, 7.7, 7.3],
  door: [3.3, 6.5, 4.8],
  spread: [3.5, 5.6, 4.8],
  rest: [5.6],
};
const TAU = Math.PI * 2;
const SHADE: Rgb = [8, 16, 22];
const EMBER: Rgb = [255, 160, 80];
export const FACETS = 10;
export const HEAPS = 6;
export const SOLES = 4;
export const PICK = { x: 250, y: 1690 };
export const TRAY = { x: 540, y: 1500, flat: 0.42 };
const FACET_LATE = [0.5, 0.35, 0.2, 0, 0.15, 0.4, 0.6, 0.7, 0.3, 0.25];

function out(t: number) {
  'worklet';
  return 1 - Math.pow(1 - clamp(t), 3);
}

function around(pen: Pen, near: number, share: number, y: number, draw: () => void) {
  'worklet';
  const size = 1 + (near - 1) * share;
  pen.within(540, y, size, size, 0, draw);
}

function behindTrench(pen: Pen, near: number, wind: number) {
  'worklet';
  around(pen, near, 0.2, 1400, () => pen.layer('sky', 1, wind * 10));
  around(pen, near, 0.4, 1400, () => pen.layer('hills', 1, wind * 24));
  around(pen, near, 0.7, 1400, () => pen.layer('town', 1, wind * 36));
  around(pen, near, 1, 1400, () => pen.layer('pit'));
}

function beforeTrench(pen: Pen, near: number) {
  'worklet';
  around(pen, near, 1.15, 1400, () => pen.layer('front'));
  around(pen, near * 1.02, 1, 1400, () => pen.layer('pick'));
}

const [, MET, SHOWN] = startsOf(LENGTHS.dig);
const dig: Frame = (pen, { grown, wind }) => {
  'worklet';
  const near = 1 + 0.05 * ease(grown / MET) + 0.13 * since(grown, SHOWN, -0.3, 3);
  behindTrench(pen, near, wind);
  around(pen, near, 1, 1400, () => {
    pen.layer('rock');
    for (let i = 0; i < 3; i++) pen.layer(`cover${i}`, 1, 0, 430 * since(grown, MET, 0.2 + (2 - i) * 0.4, 1.5));
  });
  beforeTrench(pen, near);
};

const days: Frame = (pen, { grown, length, wind }) => {
  'worklet';
  const passed = ((grown - 0.2) / (length - 0.5)) * 3,
    near = 1 + (0.06 * grown) / length;
  const dark = Math.max(1 - Math.abs(passed - 1) / 0.36, 1 - Math.abs(passed - 2) / 0.36, 0);
  pen.within(540, 1500, near, near, 0, () => {
    pen.layer('day');
    for (let i = 0; i < 3; i++) {
      const along = passed - i;
      if (along > -0.1 && along < 1.1) pen.layer('sun', 1, lerp(1180, -100, along) + wind * 40, 1080 - Math.sin(clamp(along) * Math.PI) * 330);
    }
    pen.layer('night', ease(dark * 1.25));
    pen.layer('camp');
  });
};

const grains = seeded(8);
const GRAINS = Array.from({ length: 26 }, () => ({ side: grains() < 0.5 ? -1 : 1, along: grains(), far: grains() }));
const strike: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = 1.18,
    struck = grown - 1.9,
    shake = struck > 0 && struck < 0.25 ? Math.sin(struck * 70) * 5 * (1 - struck / 0.25) : 0;
  behindTrench(pen, near, wind);
  around(pen, near, 1, 1400, () => {
    for (let i = 0; i < HEAPS; i++) {
      const piled = ease((struck - 0.15 - i * 0.13) / 1.5);
      if (piled > 0) pen.within(540, 1590, 0.72 + 0.42 * piled, piled * 1.1, 0, () => pen.layer(`heap${i}`, 1, shake));
    }
    for (let i = 0; i < FACETS; i++) {
      const fell = Math.max(0, struck - 0.12 - FACET_LATE[i] * 0.8),
        down = fell * fell * 560,
        apart = struck > 0 ? ease(struck / 0.3) * 7 : 0,
        side = (i % 5) / 2 - 1;
      const dx = shake + side * apart + side * fell * 60,
        dy = apart * 0.3 + Math.min(down, 330),
        size = 1 - clamp((down - 150) / 260) * 0.5;
      pen.turned(540 + dx, 1400 + dy, side * Math.min(fell, 0.8) * 0.18, size, () => pen.layer(`facet${i}`, clamp(1 - (down - 190) / 140), dx, dy));
    }
    if (struck > 0.6)
      GRAINS.forEach(({ side, along, far }, i) => {
        const slid = (clock * 0.34 + along) % 1,
          alpha = clamp(slid * 6) * clamp((1 - slid) * 5) * clamp(struck - 1);
        const x = 540 + side * (14 + slid * 250 * (0.5 + far * 0.5)) + wind * 60 * slid,
          y = 1378 + Math.pow(slid, 1.15) * 172 - 30 * (1 - slid);
        pen.turned(x, y, side * 0.55 * Math.min(1, slid * 2), 0.8 + 0.3 * far, () => pen.layer(`grain${i % 3}`, alpha, x, y));
      });
  });
  beforeTrench(pen, near);
};

const house: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1.02 + 0.22 * ease(grown / length);
  around(pen, near, 0.2, 1330, () => pen.layer('dusk', 1, wind * 10));
  around(pen, near, 0.45, 1330, () => pen.layer('ridge', 1, wind * 20));
  around(pen, near, 0.8, 1330, () => pen.turned(1000, 1420, Math.sin(clock * 0.9) * 0.012 + wind * 0.12, 1, () => pen.layer('farPalm')));
  around(pen, near, 1, 1330, () => pen.layer('home'));
  around(pen, near, 1.15, 1330, () => {
    pen.turned(150, 1440, Math.sin(clock * 1.1) * 0.014 + wind * 0.12, 1, () => pen.layer('nearPalm'));
    pen.layer('yard');
  });
};

const GROUND = startsOf(LENGTHS.grain)[1];
const grain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const pan = since(grown, GROUND, -0.4, 1.2),
    near = 1.06 + 0.08 * pan,
    middle = lerp(300, 760, pan),
    shift = lerp(120, -60, pan) / (1 - near);
  pen.within(middle + shift, 1450, near, near, 0, () => {
    pen.layer('store');
    for (let i = 0; i < 4; i++) {
      const lean = -0.42 + i * 0.26;
      pen.turned(260, 1196, lean + Math.sin(clock * 0.8 + lean * 5) * 0.015 + wind * 0.2, 1, () => pen.layer('ear'));
    }
    pen.layer('sack');
    const milled = since(grown, GROUND, 0, 2.6),
      turned = Math.max(0, grown - GROUND + 0.3) * 2.1 + wind * 3;
    for (let i = 0; i < 3; i++) if (milled > i * 0.2) pen.within(720, 1650, 0.92 + 0.24 * milled, 0.8 + 0.75 * milled, 0, () => pen.layer(`flour${i}`));
    pen.layer('mill');
    for (let i = 0; i < 6; i++) pen.layer('mark', 1, 720 + Math.cos(turned + (i * TAU) / 6) * 140, 1486 + Math.sin(turned + (i * TAU) / 6) * 29);
    pen.layer('eye');
    pen.layer('handle', 1, 720 + Math.cos(turned) * 158, 1486 + Math.sin(turned) * 33);
    pen.layer('sill');
  });
};

function flames(pen: Pen, x: number, y: number, size: number, clock: number, wind: number) {
  'worklet';
  for (let i = 0; i < 9; i++) {
    const at = x + ((i % 3) - 1) * 62 * size;
    pen.within(
      at,
      y,
      size * (0.9 + 0.1 * Math.sin(clock * 5 + i * 2)),
      size * (0.82 + 0.2 * Math.sin(clock * 6.3 + i * 1.7)),
      Math.sin(clock * 3 + i) * 0.06 - wind * 0.4,
      () => pen.layer(`flame${i}`, 1, at, y),
    );
  }
}

const vapour = seeded(5);
const WISPS = Array.from({ length: 6 }, () => ({ late: vapour(), aside: vapour() * 2 - 1 }));
function steam(pen: Pen, x: number, y: number, wide: number, clock: number, wind: number, strength: number) {
  'worklet';
  WISPS.forEach(({ late, aside }, i) => {
    const up = (clock * 0.2 + late) % 1,
      at = x + aside * wide + wind * 160 * up,
      high = y - up * 230 + 30;
    pen.turned(at, high, Math.sin(clock + i) * 0.12 + wind * 0.3, 0.7 + up * 0.6, () => pen.layer('steam', strength * Math.sin(up * Math.PI), at, high));
  });
}

const OVEN = startsOf(LENGTHS.pot)[2];
const pot: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = 1.05 + 0.06 * ease(grown / 22),
    shift = lerp(110, -150, since(grown, OVEN, -0.2, 2.4)) / (1 - near);
  pen.within(540 + shift, 1450, near, near, 0, () => {
    pen.layer('kitchen');
    pen.glow(400, 1600, 520, [EMBER, EMBER], [0.34 + 0.05 * Math.sin(clock * 5), 0], [0, 1]);
    pen.layer('stones');
    flames(pen, 400, 1660, 1, clock, wind);
    pen.layer('pot');
    steam(pen, 400, 1210, 80, clock, wind, 0.6);
    pen.layer('oven');
    flames(pen, 980, 1636, 0.62, clock + 3, wind);
    pen.layer('loaves');
  });
};

const shoes = seeded(12);
const PAIRS = Array.from({ length: 4 }, (_, i) =>
  Array.from({ length: 5 + (i % 2) }, (_, j) => ({
    x: 540 + (j - (4 + (i % 2)) / 2) * (112 + i * 16) + (shoes() - 0.5) * 20,
    y: 1530 + i * 84 + (shoes() - 0.5) * 14,
    size: 0.52 + i * 0.11,
    turn: (shoes() - 0.5) * 0.22,
    kind: Math.floor(shoes() * SOLES),
    order: shoes(),
  })),
).flat();
const ORDER = PAIRS.map(({ order }) => PAIRS.filter((other) => other.order < order).length);
const [, COMING] = startsOf(LENGTHS.door);
const ENTERED = 14.6;
const door: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = 1.02 + 0.07 * ease(grown / ENTERED),
    first = COMING * 0.55;
  pen.within(540, 1300, near, near, 0, () => {
    pen.layer('outside');
    pen.turned(700, 1262, Math.sin(clock * 0.9) * 0.02 + wind * 0.2, 1, () => pen.layer('palm'));
    pen.layer('entry');
    PAIRS.forEach(({ x, y, size, turn, kind }, i) => {
      const come = (grown - first - (ORDER[i] * (ENTERED - first - 3)) / PAIRS.length) / 0.45,
        down = y + (1 - out(come)) * 40;
      if (come <= 0) return;
      for (let side = -1; side < 2; side += 2) {
        const at = x + side * 37.5 * size;
        pen.within(at, down, size * side, size * 0.82, 0, () =>
          pen.turned(at, down, turn * side + 0.06, 1, () => pen.layer(`sole${kind}`, clamp(come * 2), at, down)),
        );
      }
    });
    pen.layer('step');
  });
};

const [, COVERED, SERVED] = startsOf(LENGTHS.spread);
const FED = 13.9;
const SERVING = [0.9, 2, 3.1, 4.6, 6, 7.2, 8.4, 9.6];
const DISHES = [0, 4, 2, 6, 1, 5, 3, 7]
  .map((place, i) => ({ turn: -Math.PI / 2 + (place * TAU) / 8 + TAU / 16, late: (SERVING[i] * (FED - 1.5)) / 10.2 }))
  .sort((a, b) => Math.sin(a.turn) - Math.sin(b.turn));
const spread: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = 1.03 + 0.05 * ease(grown / FED),
    { x: cx, y: cy, flat } = TRAY;
  const dish = (i: number) => {
    'worklet';
    const { turn, late } = DISHES[i],
      come = (grown - late) / 0.6,
      here = out(come),
      far = lerp(230, 410, here),
      x = cx + Math.cos(turn) * far,
      y = cy + Math.sin(turn) * far * flat,
      size = 0.62 + 0.38 * here;
    if (come > 0) pen.within(x, y, size, size * 0.52, 0, () => pen.layer(`dish${i % 3}`, clamp(come * 2.2), x, y));
  };
  pen.within(540, 1400, near, near, 0, () => {
    pen.layer('dining');
    pen.within(cx, cy, 1, flat, 0, () => pen.layer('tray', 1, cx, cy));
    for (let i = 0; i < 4; i++) dish(i);
    pen.layer('server');
    const laid = since(grown, COVERED, 0.5, 0.7) * (1 - since(grown, SERVED, 0.1, 0.7));
    if (laid < 1) steam(pen, cx, 1225, 70, clock, wind, 0.5 * (1 - laid));
    if (laid > 0) pen.layer('cover', clamp(laid * 3), lerp(330, 0, laid), lerp(-120, 0, laid));
    for (let i = 4; i < 8; i++) dish(i);
    const torn = ease((grown - 0.5) / 0.6),
      gone = 1 - ease((grown - 3.2) / 0.8);
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1,
        x = 540 + side * torn * 34,
        y = 1640;
      if (gone > 0) pen.within(x, y, 1.15, 0.7, 0, () => pen.turned(x, y, side * torn * 0.12, 1, () => pen.layer(`half${i}`, gone, x, y)));
    }
  });
};

const rest: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1.12 - 0.08 * ease(grown / length);
  pen.within(540, 1480, near, near, 0, () => {
    pen.layer('evening');
    pen.layer('gift');
    steam(pen, 380, 1290, 80, clock, wind, 0.5);
    pen.layer('wrap');
  });
};

export const trenchShots = shaded(
  [
    ...overPages(0, dig, ['dig'], LENGTHS.dig),
    ...overPages(1, days, ['days'], LENGTHS.days),
    ...overPages(2, strike, ['dig', 'strike'], LENGTHS.strike),
    ...overPages(3, house, ['house'], LENGTHS.house),
    ...overPages(4, grain, ['grain'], LENGTHS.grain),
    ...overPages(5, pot, ['pot'], LENGTHS.pot),
    ...overPages(6, door, ['door'], LENGTHS.door),
    ...overPages(7, spread, ['pot', 'spread'], LENGTHS.spread),
    ...overPages(8, rest, ['pot', 'rest'], LENGTHS.rest),
  ],
  SHADE,
  1,
);
