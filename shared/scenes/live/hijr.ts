import { clamp, ease, seeded, WIDTH, type Frame, type Rgb } from './pen';
import { overPages, shaded, since, startsOf } from './shots';

const LENGTHS = [9.3, 4.4, 5.4, 4.4, 4.8, 6.6, 7.2];
const [, NEARING, SPOKE, , WEEPING, HURRIED, PASSED] = startsOf(LENGTHS);
const PACE: [number, number][] = [
  [0, 46],
  [NEARING - 0.3, 60],
  [NEARING + 1.2, 200],
  [SPOKE - 0.6, 200],
  [SPOKE + 1.4, 0],
  [HURRIED + 1, 0],
  [HURRIED + 3.2, 430],
  [PASSED + 1.6, 430],
  [PASSED + 4.6, 50],
  [99, 24],
];

function walked(t: number) {
  'worklet';
  let far = 0;
  for (let i = 1; i < PACE.length; i++) {
    const [from, slow] = PACE[i - 1],
      [to, fast] = PACE[i],
      share = clamp((t - from) / (to - from));
    far += (to - from) * (slow * share + (fast - slow) * (share * share * share - (share * share * share * share) / 2));
  }
  return far;
}

export const STOP = walked(SPOKE + 1.4);
export const END = walked(PASSED + LENGTHS[6]);
export const VALLEY_ENDS = 1430;
export const PIECES = 3;
export const WALL = { width: Math.ceil(END + 600), y: 640 };
export const FAR = { width: Math.ceil(WIDTH + END * 0.22 + 60), y: 670 };
export const GROUND = { width: Math.ceil(WIDTH + END * 1.12 + 80), y: 1530 };
const DUSK: Rgb = [24, 28, 46];
const DEEP: Rgb = [20, 18, 34];

const random = seeded(50);
const PRINTS = Array.from({ length: Math.ceil((END * 1.12 + 1160) / 118) }, (_, i) =>
  [0, 1].map((foot) => ({ at: -900 + i * 118 + foot * 57 + random() * 16, y: 1716 + foot * 62 + (random() - 0.5) * 16, foot })),
).flat();
const ROCKS = [
  { at: -130, name: 'rock0' },
  { at: STOP * 1.7 + 1500, name: 'rock2' },
  { at: STOP * 1.7 + 2500, name: 'rock0' },
  { at: STOP * 1.7 + 3400, name: 'rock1' },
  { at: STOP * 1.7 + 4600, name: 'rock2' },
];

const valley: Frame = (pen, { grown, wind }) => {
  'worklet';
  const far = clamp(walked(grown) + wind * 50, 0, END),
    open = ease((far - (WALL.width - WIDTH - VALLEY_ENDS - 500)) / 900);
  const near = 1 + 0.09 * since(grown, SPOKE, 0.6, 6) * (1 - since(grown, HURRIED, 0.6, 2.4));
  const dim = since(grown, WEEPING, -0.4, 2.6) * (1 - since(grown, HURRIED, 1, 2.4));
  pen.layer('sky');
  pen.layer('dawn', open);
  pen.within(540, 1500, near, near, 0, () => {
    pen.layer('far', 1, far * 0.22);
    for (let i = 0; i < PIECES; i++) pen.layer(`wall${i}`, 1, far);
    for (let i = 0; i < PIECES; i++) pen.layer(`ground${i}`, 1, far * 1.12);
    for (const { at, y, foot } of PRINTS) {
      const x = 520 + far * 1.12 - at;
      if (at < far * 1.12 - 10 && x < 1200) pen.layer(`print${foot}`, 1, x, y);
    }
  });
  pen.shade(340, 580, DUSK, DUSK, 0, 0.34 * dim);
  pen.shade(920, 1000, DUSK, DEEP, 0.34 * dim, 0.58 * dim);
  for (const { at, name } of ROCKS) pen.layer(name, 1, far * 1.7 - at);
};

export const hijrShots = shaded(overPages(0, valley, ['valley'], LENGTHS), [22, 26, 36], 0.75);
