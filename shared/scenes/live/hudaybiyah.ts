import { clamp, ease, lerp, type Frame, type Pen, type Rgb } from './pen';
import { overPages, shaded, since } from './shots';

export const WELL = { top: 1010, floor: 1640, x: 540, half: 178 };
export const BOWL = { x: 812, y: 1690 };
const TILE = 12;
const BRIM = WELL.top - 60;
const UP = WELL.top - 170;
const DOWN = WELL.floor - 86;
const SHADE: Rgb = [18, 9, 24];
const STREAM: Rgb[] = [
  [191, 233, 226],
  [150, 214, 210],
  [222, 246, 238],
  [120, 196, 200],
];
const NEAR_BY = 6.8;
const LENGTHS = { tree: [6.8, 8.1], camp: [4], dry: [5.4], rim: [4.4], pour: [NEAR_BY, 8.6] };
const TO_THE_WELL = 3.4;
const TO_THE_RIM = NEAR_BY + 4.1;

export function earth(x: number, y: number) {
  'worklet';
  return y + (y < WELL.top ? 0 : 26 * Math.sin((x - 540) * 0.0058) * Math.min(1, (y - WELL.top) / 300)) + 6 * Math.sin(x * 0.02 + y * 0.01);
}

function twinkling(pen: Pen, clock: number, strength: number) {
  'worklet';
  pen.layer('light0', strength * (0.5 + 0.5 * Math.sin(clock * 1.1)));
  pen.layer('light1', strength * (0.5 + 0.5 * Math.sin(clock * 0.8 + 2)));
}

function inside(level: number, clock: number, wind: number) {
  'worklet';
  const { x, half, floor } = WELL,
    points = [x + half, floor + 60, x - half, floor + 60],
    tall = Math.min(1, Math.max(0, floor - level) / 60);
  for (let at = x - half; at < x + half; at += TILE) {
    const wave = (Math.sin(at * 0.03 + clock * 1.6 + wind * 3) * 8 + Math.sin(at * 0.013 - clock * 1.1) * 6 + (at - x) * wind * 0.12) * tall;
    const row = Math.round((level + wave) / TILE) * TILE,
      y = row * 2 - earth(at, row);
    points.push(at, y, at + TILE, y);
  }
  return points;
}

const tree: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const near = lerp(1, 1.09, ease(grown / 13));
  pen.within(480, 1350, near, near, wind * 0.02, () => {
    pen.layer('base');
    twinkling(pen, clock, 0.6);
  });
};

const camp: Frame = (pen, { grown, wind }) => {
  'worklet';
  const wide = lerp(1.16, 1, ease(grown / 4)),
    front = 1215 + 720 * clamp((grown + 0.4) / 2);
  pen.within(540, 1300, wide, wide, wind * 0.02, () => {
    pen.layer('land');
    const edge = [1090, 1180, -10, 1180];
    for (let x = -10; x < 1090; x += TILE * 3) edge.push(x, front + ((x * 7) % 5) * TILE, x + TILE * 3, front + ((x * 7) % 5) * TILE);
    pen.clipped(edge, () => pen.layer('tents'));
  });
};

function bucket(pen: Pen, y: number) {
  'worklet';
  const down = Math.round((y - UP) / 6) * 6;
  pen.clipped([400, BRIM, 680, BRIM, 680, 1900, 400, 1900], () => {
    pen.layer('rope', 1, 0, down);
    pen.layer('bucket', 1, 0, down);
  });
}

const dry: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const done = clamp((grown - 0.3) / (length - 1.4)),
    trip = (done * 2) % 1,
    left = 0.42 * (1 - ease(done)),
    near = lerp(1, 1.12, ease(grown / length));
  const level = lerp(WELL.floor + 30, WELL.top + 6, left),
    low = Math.min(level - 24, DOWN);
  const hung = done >= 1 ? UP : trip < 0.45 ? lerp(UP, low, ease(trip / 0.45)) : lerp(low, UP, ease((trip - 0.45) / 0.55));
  pen.within(540, 1500, near, near, 0, () => {
    pen.layer('dry');
    if (left > 0.004) pen.clipped(inside(level, clock, wind), () => pen.layer('filled'));
    bucket(pen, hung);
  });
};

const rim: Frame = (pen, { grown, wind }) => {
  'worklet';
  const near = lerp(1, 1.1, ease(grown / 7.8));
  pen.within(640, 1450, near, near, wind * 0.02, () => pen.layer('rim'));
};

function atTheRim(pen: Pen, grown: number, wind: number) {
  'worklet';
  const near = lerp(1, 1.1, ease((grown + LENGTHS.rim[0]) / 7.8)),
    shown = 250 * since(grown, 0, 0.5, 0.8),
    edge: number[] = [];
  for (let i = 0; i < 28; i++) edge.push(BOWL.x + Math.cos((i / 28) * Math.PI * 2) * shown, BOWL.y + Math.sin((i / 28) * Math.PI * 2) * shown);
  pen.within(640, 1450, near, near, wind * 0.02, () => {
    pen.layer('rim');
    if (shown > 0) pen.clipped(edge, () => pen.layer('bowl'));
  });
}

function inTheWell(pen: Pen, t: number, seen: number, clock: number, wind: number) {
  'worklet';
  const { top, floor, x, half } = WELL,
    poured = t - 0.9,
    wide = lerp(1.12, 1, ease(t / 7.5));
  const head = lerp(top - 90, floor - 30, clamp(poured / 0.8) ** 2),
    tail = lerp(top - 90, floor - 30, clamp((poured - 1.6) / 0.7) ** 2);
  const rise = ease((t - 2.6) / 4.9),
    full = clamp(clamp((poured - 0.8) / 2.4) * 0.035 + rise * 0.97),
    level = lerp(floor + 30, top + 6, full);
  pen.within(540, 1500, wide, wide, 0, () => {
    pen.layer('dry', seen);
    if (rise > 0) {
      pen.clipped([-20, top + 60, x - half - 60, top + 60, x - half - 60, 1930, -20, 1930], () => pen.layer('filled', rise));
      pen.clipped([x + half + 60, top + 60, 1100, top + 60, 1100, 1930, x + half + 60, 1930], () => pen.layer('filled', rise));
    }
    if (full > 0)
      pen.clipped(inside(level, clock, wind), () => {
        pen.layer('filled');
        pen.layer('deep0', 0.5 + 0.5 * Math.sin(clock * 1.3));
        pen.layer('deep1', 0.5 + 0.5 * Math.sin(clock * 0.9 + 2));
      });
    for (let y = tail, i = 0; y < head; y += TILE, i++) {
      const left = x - 9 + Math.sin(i * 2.1 + clock * 9) * 2;
      pen.shape([left, y + 1, left + 18, y, left + 17, y + TILE - 1.5, left + 1, y + TILE - 1], STREAM[i % 4], 1);
    }
  });
}

const pour: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const down = since(grown, TO_THE_WELL, -0.4, 0.8),
    back = since(grown, TO_THE_RIM, -0.5, 1.1);
  if (down < 1) atTheRim(pen, grown, wind);
  if (down > 0 && back < 1) inTheWell(pen, grown - TO_THE_WELL, down, clock, wind);
  if (back <= 0) return;
  const wide = lerp(1.14, 1, ease((grown - TO_THE_RIM) / 4.5));
  pen.within(520, 1500, wide, wide, wind * 0.02, () => {
    pen.layer('full', back);
    twinkling(pen, clock, back);
  });
};

export const hudaybiyahShots = shaded(
  [
    ...overPages(0, tree, ['tree'], LENGTHS.tree),
    ...overPages(1, camp, ['camp'], LENGTHS.camp),
    ...overPages(2, dry, ['dry'], LENGTHS.dry),
    ...overPages(3, rim, ['rim'], LENGTHS.rim),
    ...overPages(4, pour, ['dry', 'pour'], LENGTHS.pour).map((shot, i) => (i ? shot : { ...shot, sheets: ['rim', 'dry', 'pour'] })),
  ],
  SHADE,
  1,
);
