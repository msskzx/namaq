import { clamp, dimmed, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

export const ROOTS = {
  palms: [[150, 1500], [290, 1520]],
  shrubs: [[880, 1580], [1000, 1596]],
  garden: [[60, 1500], [235, 1470], [420, 1492], [860, 1486], [1010, 1470], [-10, 1640], [190, 1668], [905, 1670], [1080, 1640], [385, 1700], [715, 1705]],
};
const planted = seeded(5);
export const FIELD = [[1660, 0.62, 13], [1760, 0.8, 11], [1880, 1.02, 9]].flatMap(([y, size, count]) =>
  Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5 + (planted() - 0.5) * 0.3) / count) * (WIDTH + 60) - 30, y, size })));
export const WINDOWS = [[628.4, 1415.5], [781.8, 1416]];
const LENGTHS = [4.8, 4.2, 4.6, 5, 4.6, 3.6, 3.6, 3.8, 3.8, 6, 5];
const [SPREAD, PEGGED, PAIRED, RESTED, COVERED, WORKED, RAISED, LIT, PRESSED, GREENED, GROWN] = startsOf(LENGTHS);
const HALF = 9;
const SHADE: Rgb = [14, 32, 58];
const DUSK: Rgb = [14, 20, 58];
const STAR: Rgb = [253, 243, 212];
const LAMP: Rgb = [255, 236, 176];
const LIGHT: Rgb = [255, 217, 138];
const FURROW: Rgb = [109, 70, 50];
const DROP: Rgb = [227, 237, 240];

const skyward = seeded(6);
const STARS = Array.from({ length: 90 }, () => ({ x: skyward() * WIDTH, y: 60 + skyward() * 1150, size: 1.4 + skyward() * 2.8, faint: skyward() })).filter(({ y }) => y > 700 || y < 215);
const falling = seeded(7);
const RAIN = Array.from({ length: 150 }, () => ({ x: falling() * (WIDTH + 200) - 60, along: falling(), size: 0.75 + falling() * 0.6, late: falling() }));

function raises(pen: Pen, name: string, x: number, y: number, share: number, sway: number) {
  'worklet';
  if (share <= 0) return;
  pen.turned(x, y, sway, 1, () => pen.within(x, y, 0.55 + 0.45 * share, share, 0, () => pen.layer(name, clamp(share * 3))));
}

const land: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const spread = since(grown, SPREAD, 0.2, 4.4), rest = since(grown, RESTED, 0.2, 4), cover = since(grown, COVERED, 0.1, 4.2);
  const day = since(grown, WORKED, 0, 3.4), high = since(grown, RAISED, 0, 3.5), lamp = since(grown, LIT, 0, 3.6);
  const storm = since(grown, PRESSED, 0, 2.8) * (1 - since(grown, GREENED, 2.2, 3)), rain = since(grown, PRESSED, 1.4, 2) * (1 - since(grown, GREENED, 0.8, 3));
  const green = since(grown, GREENED, 0.4, 5), dim = Math.max(rest * 0.32, cover * 0.72) * (1 - day);
  pen.layer('first');
  pen.layer('dusk', rest * (1 - day));
  if (cover > 0 && day < 1) {
    const edge = lerp(WIDTH + 160, -260, cover), veil = [WIDTH + 40, -40];
    for (let y = -40; y <= HEIGHT; y += 60) veil.push(edge + Math.sin(y * 0.005 + clock * 0.35) * 70, y);
    veil.push(WIDTH + 40, HEIGHT);
    pen.clipped(veil, () => {
      pen.layer('night', 1 - day);
      for (const { x, y, size, faint } of STARS) pen.dot(x, y, size, STAR, (0.5 + faint * 0.5) * (1 - day));
    });
  }
  pen.layer('morning', day);
  pen.layer('noon', high);
  if (lamp > 0) {
    const y = lerp(1180, 860, lamp);
    pen.glow(800, y, 520, [LAMP, LAMP], [0.6 * lamp * (1 - storm * 0.8), 0], [0.12, 1]);
    pen.layer('sun', clamp(lamp * 3), 800, y);
  }
  pen.layer('storm', storm * 0.92);
  for (let i = 0; i < 3; i++) {
    const up = since(grown, PEGGED, 0.2 + i * 0.7, 2.4);
    pen.layer(`peak${i}`, clamp(up * 2.5), 0, 130 * (1 - up));
  }
  for (let i = 0; i < 3; i++) {
    const shift = (1 - ease(spread * 1.5 - i * 0.22)) * (WIDTH + 160);
    pen.layer(`dry${i}`, 1, shift);
    pen.layer(`green${i}`, green, shift);
    if (i === 0) {
      for (let h = 0; h < 3; h++) pen.layer(`house${h}`, since(grown, RESTED, 0, 1.8));
      WINDOWS.forEach(([x, y], k) => {
        const lit = since(grown, RESTED, 0.8 + k * 0.4, 1) * (1 - since(grown, RESTED, 3 + k * 0.8, 1.2));
        if (lit > 0) pen.shape([x - 9, y - 11, x + 9, y - 11, x + 9, y + 11, x - 9, y + 11], LIGHT, lit);
      });
    }
    if (i === 1) {
      for (let k = 0; k < 5; k++) raises(pen, `tree${k}`, ROOTS.garden[k][0], ROOTS.garden[k][1], since(grown, GROWN, 0.1 + k * 0.18, 2.6), Math.sin(clock * 0.9 + k) * 0.008 + wind * 0.2);
      ROOTS.palms.forEach(([x, y], k) => raises(pen, `palm${k}`, x, y, since(grown, PAIRED, 0.2 + k * 0.7, 2.6), Math.sin(clock * 0.8 + k) * 0.012 + wind * 0.4));
    }
  }
  ROOTS.shrubs.forEach(([x, y], k) => raises(pen, `shrub${k}`, x, y, since(grown, PAIRED, 1.8 + k * 0.6, 2), Math.sin(clock + k) * 0.01 + wind * 0.3));
  for (let i = 0; i < HALF; i++) {
    const cut = since(grown, WORKED, 0.8 + i * 0.14, 1.4), across = i - (HALF - 1) / 2;
    if (cut > 0) pen.streaks([540 + across * 62, 1690, 540 + across * lerp(62, 176, cut), lerp(1690, HEIGHT + 10, cut)], 9, FURROW, 0.5 * cut * (1 - green * 0.5));
  }
  FIELD.forEach(({ x, y }, i) => raises(pen, `wheat${i}`, x, y, since(grown, GREENED, 0.9 + (i % 7) * 0.22, 2.8), Math.sin(clock * 1.2 + i * 0.6) * 0.03 + wind * 0.8));
  for (let k = 5; k < ROOTS.garden.length; k++) raises(pen, `tree${k}`, ROOTS.garden[k][0], ROOTS.garden[k][1], since(grown, GROWN, 0.8 + (k - 5) * 0.26, 2.8), Math.sin(clock * 0.8 + (k - 5) * 2) * 0.007 + wind * 0.2);
  pen.layer('basket', since(grown, WORKED, 1.6, 1.4) * (1 - since(grown, GREENED, 0.5, 1.5)));
  if (dim > 0) {
    pen.shade(860, 140, DUSK, DUSK, 0, dim * 0.8);
    pen.shade(1000, HEIGHT - 1000, DUSK, DUSK, dim * 0.8, dim * 0.8);
  }
  if (rain > 0) {
    const drops: number[] = [];
    for (const { x, along, size, late } of RAIN) {
      if (late > rain) continue;
      const y = 960 + ((along + clock * size * 0.9) % 1) * 1000, at = x + wind * (y - 960);
      drops.push(at, y, at + (wind * 62 - 12) * size, y + 62 * size);
    }
    pen.streaks(drops, 3.4, DROP, 0.6);
  }
  for (let i = 0; i < 5; i++) {
    const come = since(grown, PRESSED, i * 0.25, 2.6);
    pen.layer(`cloud${i}`, come * (1 - since(grown, GREENED, 1.2 + i * 0.3, 3)), (i % 2 ? 1 : -1) * 420 * (1 - come) + Math.sin(clock * 0.3 + i) * 10 + wind * 160);
  }
  dimmed(pen, SHADE, 0.72);
};

export const nabaShots = overPages(0, land, ['land'], LENGTHS);
