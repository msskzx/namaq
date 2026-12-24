import { clamp, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords, overPages, shaded, startsOf } from './shots';

const LENGTHS = [8.6, 5, 5.6, 5.6, 5.2, 5.2, 3, 5.6, 7.4];
const [, SET_OUT, ON_THE_WAY, LOST, , FREED, , LONG_NIGHT, SAVED] = startsOf(LENGTHS);
export const SEWN_WIDTH = 3560;
const TOWN = 0;
const SKIRT = 860;
const GOLD: Rgb = [232, 182, 74];
const SILVER: Rgb = [185, 183, 207];
const SHADOW: Rgb = [6, 8, 24];
const TIE: Rgb = [243, 226, 184];
const CROSS: Rgb = [233, 220, 192];
const CORD = 15;
const STEP = 5;
const RAYS: Rgb[] = [
  [255, 240, 191],
  [251, 217, 143],
  [243, 181, 106],
  [224, 135, 102],
  [255, 243, 205],
];
const DISC = 4;

const VIEW: [number, number][] = [
  [0, 2480],
  [SET_OUT, 2440],
  [ON_THE_WAY, 2300],
  [LOST - 0.2, 1180],
  [LOST + 2.6, TOWN],
  [LONG_NIGHT - 3.2, TOWN],
  [LONG_NIGHT + 3.6, 1900],
  [SAVED + 3.2, TOWN],
];
const ARRIVED = LOST + 2.6;

type Point = [number, number];
const curve = (points: Point[]): Point[] =>
  points
    .slice(0, -1)
    .flatMap((b, i) => {
      const a = points[Math.max(0, i - 1)],
        c = points[i + 1],
        d = points[Math.min(points.length - 1, i + 2)];
      const steps = Math.max(2, Math.floor(Math.hypot(c[0] - b[0], c[1] - b[1]) / 14));
      return Array.from({ length: steps }, (_, k): Point => {
        const t = k / steps,
          along = (j: 0 | 1) =>
            0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        return [along(0), along(1)];
      });
    })
    .concat([points[points.length - 1]]);
const cord = (points: Point[]) =>
  curve(points).flatMap(([x, y], i, all) => {
    if (i === all.length - 1) return [];
    const [toX, toY] = all[i + 1],
      steps = Math.max(1, Math.round(Math.hypot(toX - x, toY - y) / STEP));
    return Array.from({ length: steps }, (_, k) => ({ x: lerp(x, toX, k / steps), y: lerp(y, toY, k / steps), turn: Math.atan2(toY - y, toX - x) }));
  });
type Cord = ReturnType<typeof cord>;

const MASTER = cord([
  [3640, 1600],
  [3300, 1580],
  [2960, 1612],
  [2640, 1596],
  [2380, 1630],
  [2060, 1580],
  [1700, 1622],
  [1330, 1570],
  [960, 1600],
  [640, 1560],
  [420, 1530],
  [316, 1486],
  [300, 1446],
]);
const SERVANT = cord([
  [3640, 1634],
  [3300, 1614],
  [2960, 1646],
  [2720, 1622],
  [2560, 1540],
  [2470, 1440],
  [2330, 1360],
  [2130, 1330],
  [1990, 1390],
  [2030, 1480],
  [2150, 1470],
  [2170, 1370],
  [2040, 1290],
  [1840, 1300],
  [1720, 1400],
  [1740, 1510],
  [1600, 1540],
  [1400, 1440],
  [1190, 1400],
  [1010, 1470],
  [820, 1500],
  [600, 1500],
  [440, 1500],
  [352, 1476],
  [318, 1448],
]);
const lastBefore = (path: Cord, x: number) => path.findLastIndex((point) => point.x > x);
const MASTER_WALK: [number, number][] = [
  [SET_OUT - 0.2, 0],
  [ON_THE_WAY, lastBefore(MASTER, 2700)],
  [LOST - 0.6, lastBefore(MASTER, 1500)],
  [LOST + 2.2, MASTER.length],
];
const SERVANT_WALK: [number, number][] = [
  [SET_OUT - 0.2, 0],
  [ON_THE_WAY, lastBefore(SERVANT, 2700)],
  [LOST - 0.2, lastBefore(SERVANT, 1900)],
  [LOST + 2.4, lastBefore(SERVANT, 1000)],
  [LOST + LENGTHS[3] + 1.6, SERVANT.length],
];
const TOGETHER = lastBefore(MASTER, 2730);

const random = seeded(21);
const STARS = Array.from({ length: 260 }, () => ({
  x: 700 + Math.pow(random(), 0.8) * (SEWN_WIDTH - 700),
  y: 90 + random() * 1010,
  size: 0.5 + random() * random() * 1.3,
  gold: random() < 0.3,
  late: random() * 1.6,
})).filter(star => clearOfWords(star) && !(star.y > 1040 && star.x > 1100));
const STAR_COLOURS: Rgb[] = [
  [201, 207, 232],
  [242, 207, 124],
];
const EDGE = Array.from({ length: 108 }, () => (random() - 0.5) * 90);
const SUN = [610, 1262] as const;
const RAY = [70, 122, 176, 232]
  .flatMap((far, ring) =>
    Array.from({ length: 46 }, (_, i) => {
      const turn = (-Math.PI * (i + 0.5 + (ring % 2) * 0.5)) / 46,
        reach = far + random() * 14;
      return {
        x: SUN[0] + Math.cos(turn) * reach,
        y: SUN[1] + Math.sin(turn) * reach,
        dx: Math.cos(turn) * 27,
        dy: Math.sin(turn) * 27,
        colour: ring,
        at: ring + random() * 0.9,
      };
    }),
  )
  .concat(
    Array.from({ length: 11 }, (_, i) => ({
      x: SUN[0],
      y: SUN[1] + 2 - i * 4.6,
      dx: Math.sqrt(1 - Math.pow(i / 11, 2)) * 44,
      dy: 0,
      colour: DISC,
      at: (10 - i) * 0.04 - 0.4,
    })),
  );

function along(marks: readonly (readonly number[])[], t: number, eased: boolean) {
  'worklet';
  if (t <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    const [from, before] = marks[i - 1],
      [to, after] = marks[i],
      share = (t - from) / (to - from);
    if (t < to) return lerp(before, after, eased ? ease(share) : share);
  }
  return marks[marks.length - 1][1];
}

function drawCord(pen: Pen, path: Cord, from: number, to: number, colour: Rgb, seen: number) {
  'worklet';
  const under: number[] = [],
    body: number[] = [],
    twist: number[] = [],
    light: number[] = [],
    tacks: number[] = [];
  for (let i = Math.max(0, Math.floor(from)); i < Math.min(path.length - 1, to); i++) {
    const { y, turn } = path[i],
      x = path[i].x - seen,
      next = path[i + 1];
    if (x < -30 || x > WIDTH + 30) continue;
    under.push(x + 4, y + 5, next.x - seen + 4, next.y + 5);
    body.push(x, y, next.x - seen, next.y);
    if (i % 2 === 0) {
      const dx = Math.cos(turn + 0.72) * CORD * 0.44,
        dy = Math.sin(turn + 0.72) * CORD * 0.44;
      (i % 4 ? twist : light).push(x - dx, y - dy, x + dx, y + dy);
    }
    if (i % 14 === 7) tacks.push(x + Math.sin(turn) * 11, y - Math.cos(turn) * 11, x - Math.sin(turn) * 11, y + Math.cos(turn) * 11);
  }
  if (!body.length) return;
  pen.streaks(under, CORD, SHADOW, 1);
  pen.streaks(body, CORD, [colour[0] * 0.58 + 11, colour[1] * 0.58 + 5, colour[2] * 0.58 + 7], 1);
  pen.streaks(twist, CORD * 0.34, colour, 1);
  pen.streaks(light, CORD * 0.34, [lerp(colour[0], 255, 0.45), lerp(colour[1], 246, 0.45), lerp(colour[2], 216, 0.45)], 1);
  if (tacks.length) pen.streaks(tacks, 3.2, CROSS, 1);
}

function stars(pen: Pen, grown: number, needle: number, seen: number, clock: number) {
  'worklet';
  for (let kind = 0; kind < 4; kind++) {
    const ends: number[] = [];
    for (const { x: sewnAt, y, size, gold, late } of STARS) {
      const x = sewnAt - seen;
      if ((gold ? 1 : 0) !== kind % 2 || (size > 1 ? 1 : 0) !== kind >> 1 || x < -30 || x > WIDTH + 30) continue;
      const reach = 10 * size * clamp(Math.min((sewnAt - needle) / 160 + 0.6, (grown - late) / 0.5)) * (1 + 0.12 * Math.sin(clock * 0.9 + sewnAt));
      if (reach <= 0) continue;
      ends.push(x - reach, y - reach * 0.12, x + reach, y + reach * 0.12, x + reach * 0.12, y - reach, x - reach * 0.12, y + reach);
      if (size > 1.1)
        ends.push(
          x - reach * 0.45,
          y - reach * 0.45,
          x + reach * 0.45,
          y + reach * 0.45,
          x + reach * 0.45,
          y - reach * 0.45,
          x - reach * 0.45,
          y + reach * 0.45,
        );
    }
    if (ends.length) pen.streaks(ends, kind > 1 ? 4 : 2.6, STAR_COLOURS[kind % 2], 1);
  }
}

function sunrise(pen: Pen, risen: number, seen: number) {
  'worklet';
  for (let colour = 0; colour < RAYS.length; colour++) {
    const ends: number[] = [];
    for (const { x: middle, y, dx, dy, at, colour: own } of RAY) {
      const x = middle - seen;
      const sewn = clamp((risen - at) / 0.25);
      if (own === colour && sewn > 0) ends.push(x - dx * sewn, y - dy * sewn, x + dx * sewn, y + dy * sewn);
    }
    if (!ends.length) continue;
    pen.streaks(
      ends.map((v, i) => v + (i % 2 ? 2 : 1)),
      colour === DISC ? 10 : 8,
      SHADOW,
      0.6,
    );
    pen.streaks(ends, colour === DISC ? 8 : 6.4, RAYS[colour], 1);
  }
}

const night: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const seen = clamp(along(VIEW, grown, true) - wind * 60, 0, SEWN_WIDTH - WIDTH);
  const needle = grown > ARRIVED + 1 ? -100 : grown < SET_OUT ? lerp(SEWN_WIDTH, 2380, ease(grown / 4)) : along(VIEW, grown - 0.7, true) - 60;
  pen.layer('cloth', 1, -seen);
  const edge = [WIDTH + 40, HEIGHT + 10, WIDTH + 40, SKIRT];
  EDGE.forEach((ragged, i) => edge.push(needle - seen + ragged, SKIRT + i * 10, needle - seen + ragged, SKIRT + (i + 1) * 10));
  pen.clipped(edge, () => pen.layer('sewn', 1, -seen));
  stars(pen, grown, needle, seen, clock);
  const master = along(MASTER_WALK, grown, false),
    servant = along(SERVANT_WALK, grown, false);
  drawCord(pen, MASTER, 0, master, GOLD, seen);
  const freed = SERVANT.length * (1 - clamp((grown - FREED - 1.6) / 3.2));
  drawCord(pen, SERVANT, 0, Math.min(servant, freed), SILVER, seen);
  drawCord(pen, SERVANT, freed, servant, GOLD, seen);
  const ties: number[] = [];
  for (let i = 13; i < Math.min(TOGETHER, master); i += 26) {
    const x = (MASTER[i].x + SERVANT[i].x) / 2 - seen,
      y = (MASTER[i].y + SERVANT[i].y) / 2;
    ties.push(x + 6.8, y - 22, x - 6.8, y + 22);
  }
  if (ties.length) pen.streaks(ties, 4.5, TIE, 1);
  if (grown > SAVED + 1) sunrise(pen, grown - SAVED - 1.6, seen);
};

export const nightShots = shaded(overPages(0, night, ['night'], LENGTHS), [10, 14, 34], 0.6);
