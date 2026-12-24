import { clamp, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, shaded, since, startsOf } from './shots';

const LENGTHS = [4.26, 3.3, 3.3, 7.5, 5, 5.5, 8.4];
const STARTS = startsOf(LENGTHS);
const SPRINGS = STARTS[3] + 0.5;
const PEOPLE = STARTS[4] + 0.4;
const ALL_THERE = STARTS[6] + 6;
export const MOUTH = [540, 1236] as const;
const SEA: Rgb[] = [
  [15, 63, 99],
  [29, 106, 142],
  [63, 154, 174],
  [143, 208, 203],
  [241, 242, 223],
  [22, 84, 120],
  [44, 132, 162],
];
const DROPS: Rgb[] = [
  [241, 242, 223],
  [143, 208, 203],
  [217, 181, 102],
  [241, 242, 223],
  [63, 154, 174],
];
const STREAMS = [1, 3, 2, 4, 0, 2, 3, 1, 4, 2];
const MOUTHFULS = [4, 2, 3, 1, 4, 3];
const JAR = [
  [-10, 150],
  [18, 178],
  [46, 156],
  [118, 216],
  [206, 248],
  [300, 230],
  [372, 172],
  [398, 150],
];
const COUNT = 27;
const STREAM_COUNT = 17;
const TURNS = 64;
const TAU = Math.PI * 2;

const random = seeded(4);
const RINGS = Array.from({ length: COUNT }, (_, i) => ({
  x: MOUTH[0] + (random() - 0.5) * 60,
  y: MOUTH[1] + 250 + (random() - 0.5) * 40,
  size: 86 + i * 3,
  at: SPRINGS + (i * (STARTS[5] - SPRINGS)) / COUNT,
  colour: SEA[(i * 3) % 7],
}));
const PEOPLE_DROPS = Array.from({ length: 300 }, (_, i) => ({
  x: 20 + random() * (WIDTH - 40),
  y: 800 + Math.pow(random(), 0.8) * 1130,
  size: 9 + random() * 15,
  at: PEOPLE + (i / 300) * (ALL_THERE - PEOPLE),
  colour: DROPS[Math.floor(random() * 5)],
}));

function out(t: number) {
  'worklet';
  return 1 - Math.pow(1 - clamp(t), 3);
}

function swayX(x: number, y: number, clock: number) {
  'worklet';
  return x + 26 * Math.sin(y * 0.009 + clock * 0.21) + 13 * Math.sin(y * 0.023 + x * 0.004 - clock * 0.17);
}
function swayY(x: number, y: number, clock: number) {
  'worklet';
  return y + 20 * Math.sin(x * 0.008 + 1 + clock * 0.18) + 10 * Math.sin(x * 0.019 - y * 0.006 + clock * 0.13);
}

function bath(pen: Pen, grown: number, clock: number, wind: number) {
  'worklet';
  const outline: number[][] = [];
  let area = 0;
  for (let i = COUNT - 1; i >= 0; i--) {
    const { x, y, size, at } = RINGS[i],
      wide = size * out((grown - at) / 2.2);
    if (wide <= 0) continue;
    area += wide * wide;
    const reach = Math.sqrt(area),
      points: number[] = [];
    for (let k = 0; k < TURNS; k++) {
      const turn = (k / TURNS) * TAU,
        px = x + Math.cos(turn) * reach,
        py = y + Math.sin(turn) * reach;
      points.push(swayX(px, py, clock) + wind * (py - 1200) * 0.4, swayY(px, py, clock));
    }
    outline[i] = points;
  }
  for (let i = 0; i < COUNT; i++) if (outline[i]) pen.shape(outline[i], SEA[(i * 3) % 7], 1);
  for (const { x, y, size, at, colour } of PEOPLE_DROPS) {
    const seen = out(grown - at);
    if (seen > 0) pen.dot(swayX(x, y, clock) + wind * (y - 1200) * 0.4, swayY(x, y, clock), size * seen, colour, 1);
  }
}

function side(y: number) {
  'worklet';
  let k = 1;
  while (k < JAR.length - 1 && JAR[k][0] < y) k++;
  return lerp(JAR[k - 1][1], JAR[k][1], clamp((y - JAR[k - 1][0]) / (JAR[k][0] - JAR[k - 1][0]))) + 9;
}

function brim(pen: Pen, size: number, down: number, colour: Rgb, alpha: number) {
  'worklet';
  const points: number[] = [];
  for (let k = 0; k < 40; k++) points.push(MOUTH[0] + Math.cos((k / 40) * TAU) * 146 * size, MOUTH[1] - 9 + down + Math.sin((k / 40) * TAU) * 27 * size);
  pen.shape(points, colour, alpha);
}

function overflowing(pen: Pen, risen: number, clock: number, alpha: number) {
  'worklet';
  for (let i = 0; i < STREAM_COUNT; i++) {
    const down = 392 * clamp(risen * 1.12 - 0.12 * Math.abs(Math.sin(i * 2.3))),
      points: number[] = [];
    if (down < 24) continue;
    for (let step = 0; step < 26; step++) {
      const k = step < 13 ? step : 25 - step,
        across = Math.min(1, -1 + (2 * (i + (step < 13 ? 0 : 1.12))) / STREAM_COUNT);
      const lip = -10 + 28 * Math.sqrt(Math.max(0, 1 - across * across)),
        y = lip + ((down - lip) * k) / 12;
      points.push(MOUTH[0] + across * side(y) + Math.sin(k * 0.7 - clock * 2.6 + i * 1.3) * 4, MOUTH[1] + y);
    }
    pen.shape(points, SEA[STREAMS[(i * 7) % 10]], alpha);
  }
}

const vessel: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const risen = since(grown, SPRINGS, 0, 2.6),
    left = 1 - since(grown, STARTS[5], -0.6, 3);
  pen.layer('room');
  if (risen > 0) bath(pen, grown, clock, wind);
  if (left <= 0) return;
  pen.layer('jar', left);
  const full = 0.45 + 0.55 * since(grown, SPRINGS, -0.4, 2);
  brim(pen, 1, (1 - full) * 6, SEA[1], left);
  if (risen <= 0) return;
  for (let i = 0; i < 6; i++) brim(pen, 1 - ((clock * 0.4 + i / 6) % 1) * 0.98, 0, SEA[MOUTHFULS[i]], left * full * ((clock * 0.4 + i / 6) % 1));
  overflowing(pen, risen, clock, left);
};

export const zawraShots = shaded(overPages(0, vessel, ['vessel'], LENGTHS), [8, 26, 48], 0.85);
