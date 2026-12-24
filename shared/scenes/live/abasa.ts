import { clamp, dimmed, HEIGHT, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

export const CRACK = Array.from({ length: 13 }, (_, i): [number, number] => [540 + Math.sin(i * 0.9) * (16 + i * 5) + ((i * 7) % 5) * (4 + i), 1530 + i * 34]);
export const ROOTS = {
  grave: [885, 1600],
  back: [[90, 1420], [300, 1405], [800, 1400], [1000, 1425], [400, 1440], [690, 1435]],
  palm: [560, 1530],
  olive: [190, 1560],
  fruit: [640, 1720],
  vine: [885, 1640],
  wheat: [[90, 1850], [250, 1880], [400, 1870], [170, 1930], [330, 1950]],
  clover: [[830, 1860], [990, 1880], [910, 1930]],
  grass: Array.from({ length: 13 }, (_, i) => [20 + i * 86, 1900 + (i % 3) * 22]),
};
const ON_THE_WAY = [2, 3, 3, 3, 3, 3, 1.5];
const FROM_THE_EARTH = [2, 5.8, 5, 4.6, 4, 3.8, 4.8, 1];
const WAY = startsOf(ON_THE_WAY);
const [POURED, SPLIT, GRAIN, VINE, OLIVE, GARDENS, FRUIT] = startsOf(FROM_THE_EARTH);
const MEAL = 5;
const SHADE: Rgb = [10, 22, 62];
const NIGHT: Rgb = [14, 26, 74];
const STAR: Rgb = [255, 238, 189];
const LINE: Rgb = [22, 38, 79];
const DROP: Rgb = [207, 230, 228];
const DEEP: Rgb = [74, 44, 44];
const STEM: Rgb = [74, 154, 92];
const SPROUT: Rgb = [123, 179, 90];

const skyward = seeded(3);
const STARS = Array.from({ length: 46 }, () => ({ x: skyward() * WIDTH, y: 40 + skyward() * 960, size: 4 + skyward() * 6, faint: skyward() }))
  .filter(({ y }) => y < 205 || y > 640)
  .map(({ x, y, size, faint }) => ({ faint, points: Array.from({ length: 16 }, (_, i) => {
    const turn = ((i >> 1) / 8) * Math.PI * 2, reach = (i >> 1) % 2 ? size * 0.42 : size * 1.25;
    return i % 2 ? y + Math.sin(turn) * reach : x + Math.cos(turn) * reach;
  }) }));
const falling = seeded(15);
const RAIN = Array.from({ length: 95 }, () => ({ x: falling() * WIDTH, along: falling(), size: 0.7 + falling() * 0.6, late: falling() }));

function grows(pen: Pen, name: string, root: readonly number[], share: number, sway: number) {
  'worklet';
  if (share <= 0) return;
  pen.turned(root[0], root[1], sway, 1, () => pen.within(root[0], root[1], 0.4 + 0.6 * share, share, 0, () => pen.layer(name, clamp(share * 4))));
}

function edged(pen: Pen, points: readonly number[], colour: Rgb, width: number, alpha: number) {
  'worklet';
  pen.shape(points, colour, alpha);
  const ends: number[] = [];
  for (let i = 0; i < points.length; i += 2) ends.push(points[i], points[i + 1], points[(i + 2) % points.length], points[(i + 3) % points.length]);
  pen.streaks(ends, width, LINE, alpha);
}

const way: Frame = (pen, { grown }) => {
  'worklet';
  const dawn = since(grown, WAY[1], 0, WAY[6] - WAY[1] + 1.5);
  pen.layer('back');
  for (const { faint, points } of STARS) pen.shape(points, STAR, 1 - dawn * (0.6 + faint * 0.4));
  grows(pen, 'grave', ROOTS.grave, since(grown, WAY[4], 0.4, 2.4), 0);
  if (dawn < 1) pen.shade(0, HEIGHT, NIGHT, NIGHT, 0.42 * (1 - dawn), 0.42 * (1 - dawn));
  pen.layer('kiln');
  dimmed(pen, SHADE, 0.5);
};

const meal: Frame = (pen, { grown }) => {
  'worklet';
  const closer = 1 + 0.06 * since(grown, 0, 0, MEAL);
  pen.within(540, 1500, closer, closer, 0, () => pen.layer('table'));
  pen.layer('kiln');
  dimmed(pen, SHADE, 0.6);
};

function sprouts(pen: Pen, grown: number, alpha: number) {
  'worklet';
  [2, 5, 8, 11].forEach((point, n) => {
    const up = since(grown, SPLIT, 1.8 + n * 0.4, 1.8);
    if (up <= 0) return;
    const [x, y] = CRACK[point], top = y + 16 - 72 * up;
    pen.streaks([x, y + 16, x, top], 8, STEM, alpha);
    for (const side of [-1, 1]) {
      const turn = -1.57 + side * 0.8, long = 52 * up, wide = 12 * up, c = Math.cos(turn), s = Math.sin(turn);
      const leaf: number[] = [];
      for (const [u, v] of [[0, 0], [0.25, -0.75], [0.5, -1], [0.75, -0.7], [1, 0], [0.75, 0.7], [0.5, 1], [0.25, 0.75]]) leaf.push(x + c * u * long - s * v * wide, top + s * u * long + c * v * wide);
      edged(pen, leaf, SPROUT, 3, alpha);
    }
  });
}

const earth: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const cleared = since(grown, SPLIT, 2.4, 3), split = since(grown, SPLIT, 0.3, 3), lush = since(grown, GRAIN, 0, 9);
  const sway = (i: number) => {
    'worklet';
    return Math.sin(clock * 0.8 + i * 1.3) * 0.008 + wind * 0.3;
  };
  pen.layer('wet');
  pen.layer('fair', cleared);
  pen.layer('dry');
  pen.layer('green', lush);
  ROOTS.back.forEach((root, i) => grows(pen, `back${i}`, root, since(grown, GARDENS, 0.1 + i * 0.25, 2.2), sway(i)));
  grows(pen, 'palm', ROOTS.palm, since(grown, OLIVE, 1.2, 2.6), sway(3));
  grows(pen, 'olive', ROOTS.olive, since(grown, OLIVE, 0.1, 2.4), sway(5));
  if (split > 0 && lush < 1) {
    const sides: number[] = [CRACK[0][0], 1490];
    CRACK.forEach(([x, y], i) => sides.push(x - split * (10 + i * 5.4) * (0.8 + 0.3 * Math.sin(i * 2)), y));
    for (let i = CRACK.length - 1; i >= 0; i--) sides.push(CRACK[i][0] + split * (10 + i * 5.4) * (0.8 + 0.3 * Math.cos(i * 3)), CRACK[i][1]);
    edged(pen, sides, DEEP, 6, 1 - lush);
    sprouts(pen, grown, 1 - lush);
  }
  grows(pen, 'fruit', ROOTS.fruit, since(grown, FRUIT, 0.1, 2.4), sway(7));
  grows(pen, 'vine', ROOTS.vine, since(grown, VINE, 0.1, 2.6), 0);
  ROOTS.grass.forEach((root, i) => grows(pen, `grass${i}`, root, since(grown, FRUIT, 1.4 + i * 0.12, 1.8), sway(i) * 3));
  ROOTS.wheat.forEach((root, i) => grows(pen, `wheat${i}`, root, since(grown, GRAIN, 0.2 + i * 0.35, 2.4), sway(i) * 2.4));
  ROOTS.clover.forEach((root, i) => grows(pen, `clover${i}`, root, since(grown, VINE, 1.6 + i * 0.35, 2), sway(i) * 2.4));
  const pouring = (1 - cleared) * since(grown, POURED, 0.2, 1.6);
  if (cleared < 1) {
    const drops: number[] = [];
    for (const { x, along, size, late } of RAIN) {
      if (late > pouring) continue;
      const y = 880 + ((along + clock * size * 0.75) % 1) * 1000, at = x + wind * (y - 880);
      drops.push(at, y, at - 1 + wind * 40, y + 40 * size);
    }
    pen.streaks(drops, 10, LINE, 0.8);
    pen.streaks(drops, 6, DROP, 0.95);
    for (let i = 0; i < 3; i++) pen.layer(`cloud${i}`, clamp((1 - cleared) * 1.4), (i % 2 ? 1 : -1) * 500 * cleared + Math.sin(clock * 0.3 + i) * 12 + wind * 160, 0);
  }
  pen.layer('kiln');
  dimmed(pen, SHADE, 0.55);
};

export const abasaShots = [
  ...overPages(0, way, ['path'], ON_THE_WAY),
  ...overPages(1, meal, ['food'], [MEAL]),
  ...overPages(2, earth, ['earth'], FROM_THE_EARTH),
];
