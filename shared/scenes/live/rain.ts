import { clamp, ease, HEIGHT, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

export const HORIZON = 1240;
const TAU = Math.PI * 2;
const INKS = [
  [30, 62, 112],
  [243, 172, 62],
  [226, 92, 66],
];
const SHEET = [245, 236, 216];
export const printed = (blue: number, yellow: number, red: number): Rgb => {
  const [r, g, b] = SHEET.map((white, i) => [blue, yellow, red].reduce((tone, share, k) => tone * (1 - share * (0.97 - (INKS[k][i] / 255) * 0.94)), white));
  return [Math.round(r), Math.round(g), Math.round(b)];
};
const FLOOD_WATER = printed(0.62, 0.12, 0.06),
  CLEAR_WATER = printed(0.5, 0.1, 0.02),
  RIPPLE = printed(0.2, 0.05, 0.02);
const PALE_RAIN = printed(0.12, 0.02, 0.02),
  NEAR_RAIN = printed(0.16, 0.02, 0.02),
  BLUE_RAIN = printed(0.75, 0.05, 0.1),
  DOOR_RAIN = printed(0.95, 0.05, 0.2);
const VEIL = printed(0.96, 0.08, 0.24);

const LENGTHS = { dry: [9.6], door: [7.3], road: [7.7], sky: [6.5, 6.9, 4.4, 4.8, 6], six: [5.2], open: [6.9], flood: [6.5], part: [6, 5.4], sun: [5, 6.4] };
const [, , , RISES, SPREADS] = startsOf(LENGTHS.sky);
const CLEARED = LENGTHS.part[0];

const lumps = seeded(44);
export const LUMPS = Array.from({ length: 64 }, (_, i) => {
  const turn = lumps() * TAU,
    far = Math.sqrt(lumps()) * 78,
    u = (i + 0.5) / 64;
  return {
    x: Math.cos(turn) * far,
    y: Math.sin(turn) * far * 0.92,
    wideX: (u - 0.5) * 1420 + (lumps() - 0.5) * 120,
    wideY: (lumps() - 0.5) * 150,
    size: 34 + lumps() * 22,
    wide: 96 + lumps() * 70,
    late: Math.abs(u - 0.5) * 1.1,
    phase: lumps() * 9,
  };
});
export const LUMP = 60;
const falling = seeded(90);
const DROPS = Array.from({ length: 340 }, () => ({ x: falling() * 1500 - 200, along: falling(), speed: 0.6 + falling() * 0.8, shown: falling() }));
const pooled = seeded(7);
const POOLS = Array.from({ length: 40 }, () => ({ x: pooled() * 1300 - 100, y: 1340 + pooled() * 560, speed: 0.6 + pooled() * 0.3, along: pooled() }));
const ISLANDS = [
  [180, 1452, 210, 34],
  [800, 1420, 170, 24],
  [470, 1590, 250, 40],
  [960, 1640, 210, 42],
  [90, 1730, 230, 46],
];
export const ISLAND = { w: 240, h: 44 };
export const TREES = { left: [190, 1470, 1.25], right: [965, 1330, 0.62] } as const;
export const GREEN_TREES = { near: [940, 1500, 1.35], far: [200, 1345, 0.62] } as const;
const TREADS = Array.from({ length: 12 }, (_, i) => {
  const u = Math.pow(i / 12, 0.8),
    size = lerp(1.25, 0.42, i / 12);
  return { x: lerp(236, 452, u) + (i % 2 ? 26 : -26) * size, y: lerp(1840, 1440, u), size };
});

const BED = Array.from({ length: 27 }, (_, i) => {
  const u = i / 26;
  return {
    u,
    y: HORIZON + 14 + Math.pow(u, 1.6) * 720,
    middle: 600 + Math.sin(u * 5.2) * 140 * u - 190 * u * u,
    half: (10 + Math.pow(u, 1.35) * 285) * (1 + 0.12 * Math.sin(u * 13)),
  };
});
export function bed(share: number) {
  'worklet';
  const points: number[] = [];
  for (const { y, middle, half } of BED) points.push(middle - half * share, y);
  for (let i = BED.length - 1; i >= 0; i--) points.push(BED[i].middle + BED[i].half * share, BED[i].y);
  return points;
}

function flowing(pen: Pen, share: number, clock: number, side: number) {
  'worklet';
  for (let j = 0; j < 2; j++) {
    const ends: number[] = [];
    for (let i = 4 + j; i < BED.length; i += 1) {
      const { u, y, middle, half } = BED[i],
        along = (i * 0.37 + j * 0.33 + clock * 0.16) % 1,
        wide = half * share * 0.16 * Math.sin(along * Math.PI);
      const x = middle + (Math.sin(i * 5 + j * 9) * (0.6 - side) + side) * half * share,
        down = y + along * 24 * u;
      ends.push(x - wide, down, x + wide, down + 2);
    }
    pen.streaks(ends, 3 + j * 2.5, RIPPLE, 0.7);
  }
}

function rain(pen: Pen, clock: number, amount: number, top: number, bottom: number, colour: Rgb, from: number, to: number) {
  'worklet';
  if (amount <= 0) return;
  const thin: number[] = [],
    thick: number[] = [];
  for (const { x: start, along, speed, shown } of DROPS) {
    if (shown > amount) continue;
    const fallen = (along + clock * speed * 0.95) % 1,
      x = start - fallen * 120,
      y = lerp(top, bottom, fallen),
      long = 46 * speed * Math.min(1, fallen * 9);
    if (x < from || x > to) continue;
    (speed > 1 ? thick : thin).push(x, y, x - long * 0.13, y + long);
  }
  if (thin.length) pen.streaks(thin, 4, colour, 1);
  if (thick.length) pen.streaks(thick, 5.2, colour, 1);
}

function trees(pen: Pen, name: 'bare' | 'budding', clock: number, wind: number, alpha: number) {
  'worklet';
  pen.turned(TREES.left[0], TREES.left[1], Math.sin(clock * 0.7) * 0.012 + wind * 0.25, 1, () => pen.layer(name, alpha));
  pen.turned(TREES.right[0], TREES.right[1], Math.sin(clock * 0.8 + 2) * 0.012 + wind * 0.25, TREES.right[2] / TREES.left[2], () =>
    pen.layer(name, alpha, TREES.right[0] - TREES.left[0], TREES.right[1] - TREES.left[1]),
  );
}

function dryland(pen: Pen, near: number, clock: number, wind: number) {
  'worklet';
  pen.layer('hot');
  pen.layer('sun');
  pen.within(560, 1300, near, near, 0, () => {
    pen.layer('cracked');
    trees(pen, 'bare', clock, wind, 1);
  });
}

function veiled(pen: Pen, strength: number) {
  'worklet';
  pen.shade(0, 760, VEIL, VEIL, 0.9 * strength, 0.78 * strength);
  pen.shade(760, 340, VEIL, VEIL, 0.78 * strength, 0);
}

const dry: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  dryland(pen, 1 + 0.05 * ease(grown / length), clock, wind);
};

const road: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const gone = ease(grown / length);
  pen.turned(540, HEIGHT, 0, 1 + 0.12 * gone, () => dryland(pen, 1.1 + 0.08 * gone, clock, wind));
};

function doorway(pen: Pen, near: number, wind: number, room: string, view: string, weather: () => void) {
  'worklet';
  pen.within(540, 1300, near, near, 0, () => {
    pen.layer(view, 1, wind * 40);
    weather();
    pen.layer(room);
  });
}

const door: Frame = (pen, { grown, length, wind }) => {
  'worklet';
  doorway(pen, 1 + 0.05 * ease(grown / length), wind, 'room', 'view', () => {});
};

const open: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1 + 0.05 * ease(grown / length);
  doorway(pen, near, wind, 'wetRoom', 'wetView', () => rain(pen, clock, 0.95, 800, 1500, DOOR_RAIN, 380, 710));
  for (let i = 0; i < 5; i++) {
    const u = (clock * 0.45 + i * 0.21) % 1;
    pen.ring(430 + i * 62, 1590 + (i % 2) * 56, 8 + u * 46, 3 + u * 13, 4, DOOR_RAIN, (1 - u) * 0.7);
  }
};

function cloud(pen: Pen, x: number, y: number, spread: number, dark: number, clock: number) {
  'worklet';
  for (let tone = 0; tone < 3; tone++) {
    LUMPS.forEach((lump, i) => {
      if (tone === 2 && i % 2 === 0) return;
      const open = ease(spread * 2.1 - lump.late * 1.9),
        size = lerp(lump.size, lump.wide, open);
      const cx = x + lerp(lump.x, lump.wideX, open),
        cy = y + lerp(lump.y, lump.wideY, open) + Math.sin(clock * 0.5 + lump.phase) * 3;
      const [dx, dy, wide, tall] = tone === 0 ? [0, 0.34, 1, 0.86] : tone === 1 ? [-0.05, 0, 0.92, 0.78] : [0.1, -0.3, 0.6, 0.42];
      const px = cx + size * dx,
        py = cy + size * dy;
      pen.within(px, py, (size * wide) / LUMP, (size * tall) / LUMP, 0, () => {
        if (dark < 1) pen.layer(`puff${tone}`, 1, px, py);
        pen.layer(`dark${tone}`, dark, px, py);
      });
    });
  }
}

const sky: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const up = ease((grown - RISES) / 4.3),
    spread = clamp((grown - SPREADS - 0.2) / 3.4),
    wet = since(grown, SPREADS, 1, 3.4),
    near = 1.1 - 0.1 * ease(grown / RISES);
  pen.layer('hot');
  pen.layer('cloudy', wet);
  pen.within(540, 1300, near, near, 0, () => {
    pen.layer('sun', 1, 40, -110);
    if (grown > RISES - 0.2) cloud(pen, lerp(410, 540, up) + wind * 160, lerp(HORIZON - 60, 840, up), spread, wet, clock);
    rain(pen, clock, since(grown, SPREADS, 2.2, 2.4) * 0.95, 900, HEIGHT, BLUE_RAIN, -300, 1400);
    pen.layer('cracked');
    pen.layer('damp', wet);
    trees(pen, 'bare', clock, wind, 1);
  });
  rain(pen, clock + 3, since(grown, SPREADS, 2.6, 2.2) * 0.6, 1200, HEIGHT, BLUE_RAIN, -300, 1400);
};

function storm(pen: Pen, clock: number, wind: number) {
  'worklet';
  pen.within(540, 500, 1.06, 1.03, 0, () => pen.layer('storm', 1, Math.sin(clock * 0.12) * 22 + wind * 60));
}

const six: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1 + (0.05 * grown) / length;
  pen.within(540, 1300, near, near, 0, () => {
    storm(pen, clock, wind);
    rain(pen, clock, 0.9, 820, 1300, PALE_RAIN, -300, 1400);
    pen.layer('soaked');
    const share = 0.12 + 0.86 * ease((grown - 0.3) / (length - 0.8));
    pen.shape(bed(share), FLOOD_WATER, 1);
    flowing(pen, share, clock, 0);
    trees(pen, 'budding', clock, wind, 1);
  });
  rain(pen, clock + 3, 0.75, 1180, HEIGHT, NEAR_RAIN, -300, 1400);
  veiled(pen, 0.9);
};

const flood: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const left = 1 - 0.42 * ease(grown / length);
  storm(pen, clock, wind);
  pen.within(540, 1300, 1.2, 1.2, 0, () => {
    pen.layer('drowned', 1, 0, -90);
    for (const [x, y, w, h] of ISLANDS) pen.within(x, y - 90, (w * left) / ISLAND.w, (h * left) / ISLAND.h, 0, () => pen.layer('island', 1, x, y - 90));
    pen.turned(TREES.left[0], TREES.left[1] - 98, Math.sin(clock * 0.9) * 0.02 + wind * 0.25, 0.88, () => pen.layer('budding', 1, 0, -98));
  });
  for (const { x, y, speed, along } of POOLS) {
    const u = (clock * speed + along) % 1,
      size = (y - 1200) / 420;
    pen.ring(x, y, (5 + u * 40) * size, (2 + u * 11) * size, 2 + 2.5 * size, NEAR_RAIN, (1 - u) * 0.9);
  }
  rain(pen, clock + 3, 0.9, 860, HEIGHT, PALE_RAIN, -300, 1400);
  veiled(pen, 1);
};

const part: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const parted = clamp(ease((grown - 0.8) / 4.4) + wind * 0.5),
    out = 1.12 - 0.12 * since(grown, CLEARED, 0, 3);
  pen.within(540, 1300, out, out, 0, () => {
    pen.layer('grey');
    pen.layer('clearing', parted);
    const sway = Math.sin(clock * 0.3) * 8;
    pen.layer('row0', 1, sway);
    pen.layer('left1', 1, -150 * parted - sway);
    pen.layer('right1', 1, 150 * parted - sway);
    pen.layer('left2', 1, -430 * parted + sway);
    pen.layer('right2', 1, 430 * parted + sway);
    rain(pen, clock, 0.95, 860, 1330, BLUE_RAIN, -300, lerp(540, 250, parted));
    rain(pen, clock, 0.95, 860, 1330, BLUE_RAIN, lerp(540, 830, parted), 1400);
    pen.layer('soaked');
    pen.layer('greening', parted);
    pen.shape(bed(0.95), FLOOD_WATER, 1);
    pen.shape(bed(0.95), CLEAR_WATER, parted);
    flowing(pen, 0.95, clock, 0);
    pen.layer('hills');
  });
  rain(pen, clock + 3, 0.95, 1000, HEIGHT, NEAR_RAIN, -300, lerp(540, 230, parted));
  rain(pen, clock + 5, 0.95, 1000, HEIGHT, NEAR_RAIN, lerp(540, 860, parted), 1400);
  veiled(pen, 1);
};

const sun: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = 1 + 0.05 * ease(grown / 11.4);
  pen.layer('fair');
  pen.within(540, 1300, near, near, 0, () => {
    for (const [x, y, size, tall, speed] of [
      [-60, 980, 0.32, 0.32, -5],
      [60, 1020, 1.5, 0.9, -7],
      [1060, 1080, 1.2, 0.72, 7],
    ]) {
      const at = x + grown * speed + wind * 200;
      pen.within(at, y, size, tall, 0, () => pen.layer('cloud', 1, at, y));
    }
    pen.layer('green');
    flowing(pen, 0.62, clock, 0.5);
    TREADS.forEach(({ x, y, size }, i) => pen.turned(x, y, 0.42, size, () => pen.layer('tread', clamp((grown - 1) * 2.1 - i), x, y)));
    pen.turned(GREEN_TREES.near[0], GREEN_TREES.near[1], Math.sin(clock * 0.7) * 0.012 + wind * 0.2, 1, () => pen.layer('leafy'));
    const [x, y, size] = GREEN_TREES.far;
    pen.turned(x, y, Math.sin(clock * 0.8 + 2) * 0.012 + wind * 0.2, size / GREEN_TREES.near[2], () =>
      pen.layer('leafy', 1, x - GREEN_TREES.near[0], y - GREEN_TREES.near[1]),
    );
  });
};

export const rainShots = [
  ...overPages(0, dry, ['dry'], LENGTHS.dry),
  ...overPages(1, door, ['door'], LENGTHS.door),
  ...overPages(2, road, ['dry'], LENGTHS.road),
  ...overPages(3, sky, ['dry', 'sky'], LENGTHS.sky),
  ...overPages(4, six, ['six'], LENGTHS.six),
  ...overPages(5, open, ['open'], LENGTHS.open),
  ...overPages(6, flood, ['six', 'flood'], LENGTHS.flood),
  ...overPages(7, part, ['six', 'part'], LENGTHS.part),
  ...overPages(8, sun, ['sun'], LENGTHS.sun),
];
