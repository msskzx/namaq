import { dimmed, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since } from './shots';

type Point = readonly [number, number];
export const BASE = 1650;
export const RIDGE: Point[] = [[-70, 1600], [20, 1392], [70, 1424], [150, 1226], [196, 1262], [268, 1040], [318, 1078], [384, 900], [430, 930], [520, 806], [588, 848], [640, 822], [700, 960], [748, 944], [812, 1108], [858, 1090], [930, 1282], [976, 1270], [1060, 1440], [1150, 1600]];
const broken = (points: readonly Point[], seed: number, parts: number, across: number, down: number): Point[] => {
  const random = seeded(seed);
  return points.flatMap((point, i) => i === 0 ? [point] : Array.from({ length: parts }, (_, k): Point => {
    const [x, y] = points[i - 1], share = (k + 1) / parts;
    return share === 1 ? point : [lerp(x, point[0], share) + (random() - 0.5) * across, lerp(y, point[1], share) + (random() - 0.5) * down];
  }));
};
export const CREST = broken(RIDGE, 21, 4, 26, 21);
const SILHOUETTE = [...CREST, [1150, BASE], [-70, BASE]].flat();
export const SPLITS = ([
  [[318, 1040], [352, 1090], [300, 1180], [330, 1290], [268, 1400], [292, 1520], [244, 1680]],
  [[560, 790], [528, 900], [566, 985], [512, 1090], [552, 1190], [492, 1300], [536, 1420], [480, 1530], [512, 1680]],
  [[738, 930], [730, 1070], [786, 1170], [744, 1290], [802, 1390], [766, 1500], [820, 1680]],
] as Point[][]).map((split, i) => broken(split, i * 31, 4, 22, 12));
const BRANCHES = ([
  [[528, 900], [460, 960], [440, 1050], [390, 1110]],
  [[512, 1090], [600, 1150], [640, 1240], [700, 1270]],
  [[492, 1300], [410, 1350], [390, 1440], [340, 1480]],
  [[536, 1420], [610, 1450], [640, 1540]],
  [[744, 1290], [670, 1340], [664, 1430]],
  [[786, 1170], [850, 1240], [880, 1330]],
] as Point[][]).map((branch, i) => broken(branch, (i + 9) * 31, 4, 22, 12));
const HINGES = [150, 420, 640, 930];
const LEANS = [-1.5, -0.6, 0.6, 1.5];
const DROPS = [16, 5, 9, 20];
const HUMBLED = 13;
const SIZE = 0.9;
const WHOLE = 6;
const SHADE: Rgb = [16, 42, 52];
const DEEP: Rgb = [21, 32, 44];
const RIM: Rgb = [243, 210, 154];

function crack(pen: Pen, line: readonly Point[], share: number, width: number) {
  'worklet';
  if (share <= 0) return;
  const reach = (line.length - 1) * share, left: number[] = [], right: Point[] = [], rim: number[] = [];
  for (let i = 0; i <= Math.ceil(reach); i++) {
    const [x, y] = line[i], [x0, y0] = line[Math.max(0, i - 1)], along = i > reach ? reach - i + 1 : 1;
    const half = width * Math.min(1, (i + 1) / 3, Math.max(0, reach - i) / 5) * (0.55 + 0.45 * Math.sin(i * 1.7 + 1)) + 0.7;
    const at = lerp(x0, x, along), down = lerp(y0, y, along);
    left.push(at - half, down);
    right.push([at + half, down]);
  }
  for (let i = right.length - 1; i >= 0; i--) left.push(right[i][0], right[i][1]);
  for (let i = 1; i < right.length; i++) rim.push(right[i - 1][0], right[i - 1][1], right[i][0], right[i][1]);
  pen.shape(left, DEEP, 1);
  pen.streaks(rim, 3, RIM, 0.9);
}

const near: Frame = (pen, { grown }) => {
  'worklet';
  const bowed = since(grown, 0, 3, 5), apart = since(grown, 0, 7.6, 5);
  pen.layer('sky');
  pen.within(540, 1640, SIZE + bowed * 0.025, SIZE - bowed * 0.085, bowed * 0.035, () => {
    if (apart > 0) pen.layer('depth');
    for (let i = 0; i < 4; i++)
      pen.turned(HINGES[i], 1640, LEANS[i] * apart * 0.012, 1, () => pen.layer(`piece${i}`, 1, LEANS[i] * apart * 6, DROPS[i] * apart));
    pen.clipped(SILHOUETTE, () => {
      SPLITS.forEach((split, i) => crack(pen, split, since(grown, 0, 6 + (i === 0 ? 1 : i === 1 ? 0 : 1.6), 4.4), 5 + apart * 5));
      BRANCHES.forEach((branch, i) => crack(pen, branch, since(grown, 0, 7.6 + i * 0.4, 2.6), 4.5));
    });
  });
  pen.layer('ground');
  dimmed(pen, SHADE, 0.45);
};

const far: Frame = (pen, { grown }) => {
  'worklet';
  const back = 1 - ease(grown / WHOLE);
  const nearer = (amount: number, name: string) => {
    'worklet';
    pen.within(540, 1400, 1 + amount * back, 1 + amount * back, 0, () => pen.layer(name));
  };
  pen.layer('sky');
  nearer(0.07, 'mountain');
  nearer(0.12, 'road');
  dimmed(pen, SHADE, 0.45);
};

export const hashrShots = [...overPages(0, near, ['near'], [HUMBLED]), ...overPages(1, far, ['far'], [WHOLE])];
