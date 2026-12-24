import { clamp, dimmed, ease, HEIGHT, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

type Rooted = { x: number; y: number; size: number };
const rows = (seed: number, lines: readonly (readonly [number, number, number])[]): Rooted[] => {
  const random = seeded(seed);
  return lines.flatMap(([y, size, count]) => Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5 + (random() - 0.5) * 0.4) / count) * 1140 - 30, y: y + (random() - 0.5) * 24, size })));
};
export const FLOWERS: Rooted[] = [[150, 1560, 0.95], [330, 1610, 1], [520, 1548, 0.85], [700, 1625, 1.05], [890, 1560, 0.95], [1010, 1650, 1.1], [230, 1742, 1.2], [600, 1760, 1.25], [850, 1752, 1.15]].map(([x, y, size]) => ({ x, y, size }));
export const CROPS = rows(40, [[1470, 0.62, 8], [1560, 0.8, 7], [1680, 1, 6], [1800, 1.2, 5]]);
export const REVIVED = rows(70, [[1520, 0.7, 7], [1660, 0.95, 6], [1800, 1.2, 5]]);
export const PALMS = [{ x: 850, top: 1130, size: 0.62 }, { x: 170, top: 1010, size: 0.72 }, { x: 520, top: 880, size: 1 }];
export const FRONDS = 13;
export const CLUSTERS = 5;

const LENGTHS = [5.4, 8.1, 3.6];
const [, SPREAD, SEEN] = startsOf(LENGTHS);
const RAIN = 8;
const RISE = 5.6;
const REVIVAL = 6.4;
const SHADE: Rgb = [10, 18, 34];
const DARK: Rgb = [8, 20, 36];
const DROP: Rgb = [207, 223, 234];

const lights = seeded(12);
const STARS = Array.from({ length: 74 }, () => {
  const y = 70 + Math.pow(lights(), 0.9) * 1500, x = lights() * 1040 + 20;
  return { x, y, name: `star${Math.floor(lights() * 3)}${lights() < 0.55 ? 0 : lights() < 0.7 ? 1 : 2}`, late: lights() };
}).filter(({ x, y }) => y <= 205 || y >= 700 || x <= 90 || x >= 900);
const falling = seeded(41);
const DROPS = Array.from({ length: 120 }, () => ({ x: falling() * 1160 - 30, along: falling(), size: 0.7 + falling() * 0.6, late: falling() }));

function settle(t: number) {
  'worklet';
  return 1 - Math.pow(1 - clamp(t), 3);
}

function grows(pen: Pen, name: string, { x, y }: Rooted, share: number, sway: number) {
  'worklet';
  if (share <= 0) return;
  pen.turned(x, y, sway, 1, () => pen.within(x, y, 0.5 + 0.5 * share, share, 0, () => pen.layer(name)));
}

const earth: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const dawn = since(grown, SEEN, -0.6, 4), since1 = grown - SPREAD;
  pen.layer('night');
  pen.layer('day', dawn);
  for (const { x, y, name, late } of STARS) {
    const lit = settle((grown - late * 4.6) / 0.7);
    if (lit > 0) pen.turned(x, y, late * 6 + Math.sin(clock * 0.6 + late * 9) * 0.05, 0.4 + 0.6 * lit, () => pen.layer(name, lit * (1 - dawn * 0.9), x, y));
  }
  const unrolled = (name: string, wait: number) => {
    'worklet';
    const open = ease((since1 - wait) / 2.2);
    if (open <= 0) return;
    if (open >= 1) return pen.layer(name);
    const edge = lerp(1240, -520, open), area = [1300, 1100];
    for (let y = 1100; y <= HEIGHT + 60; y += 30) area.push(edge + Math.pow((HEIGHT + 60 - y) / 900, 1.4) * 420 + Math.sin(y * 0.018 + wait * 9) * 16, y);
    area.push(1300, HEIGHT + 60);
    pen.clipped(area, () => pen.layer(name, 1, 0, 26 * (1 - open)));
  };
  unrolled('far', -0.2);
  for (let i = 0; i < 3; i++) {
    const set = clamp(since1 - 2.3 - i * 0.75);
    if (set > 0) pen.layer(`peak${i}`, ease(set * 1.4), 0, -150 * (1 - ease(set)));
  }
  unrolled('land0', 0.1);
  unrolled('land1', 0.4);
  unrolled('land2', 0.7);
  FLOWERS.forEach((root, i) => grows(pen, `flower${i}`, root, settle((since1 - 5 - i * 0.22) / 1.3), Math.sin(clock * 1.1 + i) * 0.02 + wind * 0.6));
  dimmed(pen, SHADE, 0.6);
};

const rain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const gathered = since(grown, 0, 0, 2.6), wet = since(grown, 0, 3, 3), last = since(grown, 0, 0.8, 2);
  const crops = (near: boolean) => {
    'worklet';
    CROPS.forEach((root, i) => {
      if (root.y >= 1545 === near) grows(pen, `crop${i}`, root, settle((grown - 3.4 - i * 0.08) / 2.4), Math.sin(clock * 1.2 + i) * 0.02 + wind * 0.6);
    });
  };
  pen.layer('sky');
  pen.layer('hills');
  pen.layer('dry0');
  pen.layer('green0', wet);
  crops(false);
  pen.layer('dry1');
  pen.layer('green1', wet);
  crops(true);
  pen.layer('front');
  const pouring = since(grown, 0, 1.6, 1.4) * (1 - 0.45 * since(grown, 0, 6, 2));
  const drops: number[] = [];
  for (const { x, along, size, late } of DROPS) {
    if (late > pouring) continue;
    const y = 960 + ((along + clock * size * 0.62) % 1) * 980, at = x + wind * (y - 960);
    drops.push(at, y, at + (wind * 40 - 2) * size, y + 40 * size);
  }
  if (drops.length) {
    pen.streaks(drops, 7, DARK, 0.28);
    pen.streaks(drops, 4.4, DROP, 0.8);
  }
  for (let i = 0; i < 3; i++) {
    const side = i === 0 ? -760 : i === 1 ? 760 : 0;
    pen.layer(`cloud${i}`, i === 2 ? since(grown, 0, 0.8, 1.6) : 1, side * (1 - gathered) + Math.sin(clock * 0.5 + i) * 5 + wind * 160, (i === 2 ? -90 * (1 - last) : 0) + Math.sin(clock * 0.7 + i) * 4);
  }
  dimmed(pen, SHADE, 0.75);
};

const palms: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const height = lerp(-960, -150, since(grown, 0, 0.3, 4.6));
  pen.layer('sky');
  pen.layer('hills', 1, 0, -height * 0.65);
  pen.layer('ground', 1, 0, -height);
  PALMS.forEach(({ x, top }, j) => {
    const shift = -height + (j < 2 ? height * 0.12 : 0), y = top + shift;
    pen.layer(`trunk${j}`, 1, 0, shift);
    for (let i = 0; i < FRONDS; i++) pen.turned(x, y, Math.sin(clock + i * 0.7 + j) * 0.022 + wind * 0.5, 1, () => pen.layer(`frond${j}-${i}`, 1, 0, shift));
    for (let row = 0; row < CLUSTERS; row++) {
      const set = settle((grown - 3.4 - row * 0.16 - j * 0.1) / 0.8);
      if (set > 0) pen.turned(x, y + 60 + row * 27, 0, set, () => pen.layer(`spathe${j}-${row}`, 1, 0, shift));
    }
  });
  pen.layer('ground', 1, 0, 60 - height);
  dimmed(pen, SHADE, 0.7);
};

const town: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('grey');
  pen.layer('clear', since(grown, 0, 1.2, 4.2));
  for (let i = 0; i < 4; i++) {
    pen.layer(`dead${i}`);
    const open = since(grown, 0, 1.2 + i * 0.25, 3.6);
    if (open > 0) {
      const edge = 1240 - 1460 * open, area = [1300, -50];
      for (let y = -50; y <= HEIGHT + 50; y += 60) area.push(edge + Math.sin(y * 0.02 + i) * 46, y);
      area.push(1300, HEIGHT + 50);
      pen.clipped(area, () => pen.layer(`alive${i}`));
    }
    if (i === 1) pen.layer('houses');
    REVIVED.forEach((root, k) => {
      if ((root.y < 1580 ? 1 : root.y < 1740 ? 2 : 3) === i) grows(pen, `plant${k}`, root, settle((grown - 1.8 - (1 - root.x / 1140) * 2.8) / 1.5), Math.sin(clock * 1.1 + k) * 0.02 + wind * 0.6);
    });
  }
  dimmed(pen, SHADE, 0.75);
};

export const qafShots = [
  ...overPages(0, earth, ['earth'], LENGTHS),
  ...overPages(1, rain, ['rain'], [RAIN]),
  ...overPages(2, palms, ['palms'], [RISE]),
  ...overPages(3, town, ['town'], [REVIVAL]),
];
