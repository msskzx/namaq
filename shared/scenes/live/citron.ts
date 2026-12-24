import { curve } from './curve';
import { ease, lerp, seeded, type Frame, type Pen } from './pen';
import { overPages, since } from './shots';
import { stand } from './stand';

const PAGES = [5, 7];
const READ = 7;

function sway(clock: number, i: number, size = 1) {
  'worklet';
  return (Math.sin(clock * 0.8 + i * 1.7) * 0.6 + Math.sin(clock * 0.47 + i * 2.9) * 0.4) * 0.03 * size;
}

const LEAVES = [[330, 1105, 2.5, 0, 1], [420, 1066, -2.5, 1, 0.94], [520, 1030, 1.95, 2, 1.1], [560, 1015, -1.95, 0, 0.76], [742, 930, -2.75, 2, 0.9], [830, 990, 1.1, 1, 0.9], [1010, 988, 1.25, 0, 0.94], [980, 996, -1.1, 1, 0.8]];
const BEHIND = 5;
function leaves(pen: Pen, from: number, to: number, clock: number, wind: number) {
  'worklet';
  for (let i = from; i < to; i++) {
    const [x, y, turn, blade, size] = LEAVES[i];
    stand(pen, `leaf${blade}`, x, y, 1, size, turn + sway(clock, i) + wind);
  }
}
const citron: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const open = since(grown, PAGES[0], 0, 2.4);
  pen.layer('plate');
  pen.layer('branch');
  leaves(pen, 0, BEHIND, clock, wind);
  stand(pen, 'small', 928, 1104, 1, 1, sway(clock, 5, 0.6) - wind * 0.6);
  stand(pen, 'whole', 655, 1078, 1, 1, sway(clock, 3, 0.5) - wind * 0.5);
  leaves(pen, BEHIND, LEAVES.length, clock, wind);
  stand(pen, 'bloom', 742, 926, 1, 0.7, sway(clock, 1) + wind);
  stand(pen, 'half', 300, 1480 + (1 - open) * 26, open, 1, (1 - open) * -0.12);
};

const hung = seeded(14);
export const STRANDS: number[][][] = [];
const DATES: number[][] = [];
for (let i = 0; i < 17; i++) {
  const u = i / 16 - 0.5;
  const strand = curve([[640, 1000], [640 + u * 200, 1060], [600 + u * 560, 1190 + Math.abs(u) * -40], [590 + u * 660, 1470 - Math.abs(u) * 330 + hung() * 50]], 12);
  STRANDS.push(strand);
  for (let k = 12; k < strand.length; k += 5) DATES.push([...strand[k], (hung() - 0.5) - u * 0.5, Math.floor(hung() * 4), hung() * 0.14 + 0.92]);
}
DATES.sort((a, b) => a[1] - b[1]);
const date: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const open = since(grown, 0, 3.2, 2);
  pen.layer('plate');
  pen.turned(640, 900, sway(clock, 1, 0.22) - wind * 0.4, 1, () => {
    pen.layer('strands');
    DATES.forEach(([x, y, turn, kind, size], i) => stand(pen, `date${kind}`, x, y, 1, size * since(grown, 0, 0.1 + i * 0.012, 1), turn + sway(clock, i % 7, 0.5) - wind * 0.5));
  });
  stand(pen, 'cut', 250, 1640, open, 1, 1.15);
  stand(pen, 'stone', 420, 1668, open, 1, 1.8);
  stand(pen, 'fallen', 720, 1680, open, 1.1, 1.45);
};

export const SPRIGS = [
  [[540, 1700], [536, 1500], [556, 1290], [548, 1040]],
  [[540, 1600], [470, 1480], [380, 1360], [318, 1190]],
  [[540, 1560], [620, 1450], [720, 1340], [778, 1150]],
  [[538, 1660], [440, 1600], [330, 1560], [230, 1470]],
  [[540, 1640], [650, 1580], [760, 1550], [860, 1450]],
].map(points => curve(points, 16));
const LEAFY = SPRIGS.flatMap((sprig, s) => {
  const parts: { name: string; x: number; y: number; turn: number; size: number }[] = [];
  for (let k = 7; k < sprig.length - 1; k += 6) {
    const [x, y] = sprig[k], u = k / sprig.length, turn = Math.atan2(sprig[k + 1][1] - y, sprig[k + 1][0] - x);
    if (u > 0.76) parts.push({ name: 'bloom', x, y, turn, size: 0.9 });
    for (const side of [-1, 1]) parts.push({ name: `leaf${u > 0.7 ? 2 : u > 0.4 ? 1 : 0}`, x, y, turn: turn + side * lerp(1.15, 0.8, u), size: lerp(1.12, 0.62, u) * (s ? 0.86 : 1.06) });
  }
  const [x, y] = sprig[sprig.length - 1];
  return [...parts, { name: 'bloom', x, y, turn: -1.5, size: 1.15 }];
});
const basil: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('plate');
  pen.within(540, 1700, 1, 1, sway(clock, 2, 0.5) + wind, () => {
    pen.layer('stems');
    LEAFY.forEach(({ name, x, y, turn, size }, i) => stand(pen, name, x, y, 1, size * since(grown, 0, 0.1 + (1700 - y) * 0.0028, 1.3), turn + sway(clock, i, 0.9) + wind));
  });
};

const LOBED = [[930, 1130, -1.2, 0, 1], [740, 1188, 2.2, 1, 1], [560, 1150, -1.9, 0, 0.95], [420, 1180, 1.9, 0, 1], [190, 1130, -1.4, 1, 1.05], [210, 1136, 2, 1, 1.1], [1010, 1150, 1.4, 1, 0.95]];
const colocynth: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const open = since(grown, 0, 3, 2.2);
  const shadow = (x: number, y: number, across: number, down: number, alpha: number) => {
    'worklet';
    if (alpha > 0) pen.within(x, y, across, down, 0, () => pen.layer('shadow', alpha, x, y));
  };
  pen.layer('plate');
  pen.layer('vine');
  shadow(630, 1622, 0.92, 0.8, 1);
  LOBED.forEach(([x, y, turn, kind, size], i) => stand(pen, `lobed${kind}`, x, y, 1, size * (0.86 + 0.14 * ease((grown - 0.1 - i * 0.1) / 1.6)), turn + sway(clock, i, 0.8) + wind));
  stand(pen, 'little', 918, 1412);
  stand(pen, 'melon', 612, 1480, 1, 1, 0.1);
  shadow(258, 1652, 0.72, 0.7, open);
  stand(pen, 'half', 256, 1528 + (1 - open) * 26, open);
};

export const citronShots = [...overPages(0, citron, ['citron'], PAGES), ...overPages(1, date, ['date'], [READ]), ...overPages(2, basil, ['basil'], [READ]), ...overPages(3, colocynth, ['colocynth'], [READ])];
