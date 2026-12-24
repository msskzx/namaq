import { clamp, dimmed, ease, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

export const SPAN = 1440;
export const SPRINGS = [[150, 1560, 1], [420, 1690, 1.3], [905, 1600, 1.05], [660, 1780, 1.45], [1010, 1760, 1.2]];
const LENGTHS = [4, 9.2, 4, 9, 5];
const [, SPRUNG, BUILT, SAILED, CALMED] = startsOf(LENGTHS);
const SHADE: Rgb = [20, 14, 16];
const RIPPLE: Rgb = [219, 226, 207];
const RAIN: readonly Rgb[] = [[232, 211, 172], [169, 182, 180]];
const LOOKS = 3;

const random = seeded(8);
const DROPS = Array.from({ length: 190 }, () => ({ x: random() * (WIDTH + 420), phase: random(), speed: 0.7 + random() * 0.7, first: random() }))
  .map(drop => ({ ...drop, look: Math.min(LOOKS - 1, Math.floor(((drop.speed - 0.7) / 0.7) * LOOKS)) }));

function wave(pen: Pen, i: number, clock: number, level: number, rough: number, wind: number) {
  'worklet';
  const drift = clock * (16 + i * 9) * (0.45 + 0.55 * rough) + i * 330 - wind * 160 * (i + 1);
  const from = ((drift % SPAN) + SPAN) % SPAN, y = level + Math.sin(clock * (0.8 - i * 0.07) + i * 1.7) * (8 + i * 4) * rough;
  pen.layer(`sea${i}`, 1, -from, y);
  if (from > SPAN - WIDTH) pen.layer(`sea${i}`, 1, SPAN - from, y);
}

function rain(pen: Pen, pour: number, clock: number, wind: number) {
  'worklet';
  if (pour <= 0) return;
  const ends: number[][] = [];
  for (let look = 0; look < LOOKS * 2; look++) ends.push([]);
  const slant = 330 - wind * 1800;
  for (const drop of DROPS) {
    if (drop.first > pour) continue;
    const down = (drop.phase + clock * drop.speed * 1.15) % 1, x = drop.x - down * slant, y = -80 + down * 2060;
    ends[drop.look + (drop.first < 0.3 ? 0 : LOOKS)].push(x, y, x - (13 - wind * 70) * drop.speed, y + 84 * drop.speed);
  }
  for (let look = 0; look < LOOKS * 2; look++) {
    const speed = 0.7 + (((look % LOOKS) + 0.5) / LOOKS) * 0.7;
    pen.streaks(ends[look], 3.4 * speed, RAIN[look < LOOKS ? 0 : 1], 0.5 * speed);
  }
}

const flood: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const calm = since(grown, CALMED, 0.2, 4.6), rise = since(grown, SPRUNG, 3, 6), well = since(grown, SPRUNG, 0.4, 3.6);
  const close = since(grown, BUILT, 0, 3.4) * (1 - since(grown, SAILED, 0.2, 3.6)), go = since(grown, SAILED, 0, 9);
  const level = lerp(760, 0, rise) + calm * 40, rough = lerp(1, 0.28, calm);
  pen.layer('storm');
  pen.layer('calm', calm);
  pen.layer('far', 1, 0, 46 * rise);
  pen.layer('near', 1, 0, 150 * rise);
  if (rise < 1) {
    pen.layer('land');
    SPRINGS.forEach(([x, y, size], i) => {
      const open = clamp(well * 1.8 - i * 0.18);
      if (open <= 0) return;
      const wide = size * (0.15 + 1.15 * ease(open));
      pen.turned(x, y, 0, wide, () => pen.layer(`spring${i}`, 1, x, y));
      for (let n = 0; n < 3; n++) {
        const out = (clock * 0.55 + n / 3 + i * 0.2) % 1;
        pen.ring(x, y - 6 * wide, (30 + out * 175) * wide, (9 + out * 55) * wide, (5 * (1 - out) + 1) * wide, RIPPLE, 0.6 * (1 - out) * clamp(open * 2));
      }
    });
  }
  if (rise > 0) {
    wave(pen, 0, clock, level, rough, wind);
    wave(pen, 1, clock, level, rough, wind);
  }
  const x = lerp(560, 470, close) - go * 150 + calm * 60 + wind * 240 * rise;
  const y = lerp(1400, 1372, rise) + Math.sin(clock * 0.9) * 12 * rise * rough + calm * 40;
  const lean = (Math.sin(clock * 0.7 + 1) * 0.026 + 0.012) * rise * rough + wind * 0.5 * rise;
  pen.turned(x, y, lean, lerp(0.62, 0.94, close) - go * 0.06 * (1 - close), () => pen.layer('ark', 1, x, y));
  if (rise > 0) {
    wave(pen, 2, clock, level + 60 * close, rough, wind);
    wave(pen, 3, clock, level + 60 * close, rough, wind);
  }
  rain(pen, ease((grown - 0.4) / 3) * (1 - since(grown, CALMED, 0, 3)), clock, wind);
  dimmed(pen, SHADE, 0.85);
};

export const qamarShots = overPages(0, flood, ['flood'], LENGTHS);
