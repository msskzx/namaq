import { flame, lit } from './flame';
import { clamp, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';
import { onBlack, strip } from './strip';

const NIGHT: Rgb = [7, 11, 24];
const SHADE: Rgb = [22, 15, 30];
const MOON: Rgb = [176, 206, 236];
const FLOUR: Rgb = [241, 243, 234];
const GRAIN: Rgb = [255, 246, 214];

const STONE = { x: 520, y: 1472, flat: 88 / 312, painted: 1320, rim: 316, peg: 218 };
const LAMP = { x: 258, y: 1222, high: 122 };
const PER_SECOND = 0.85;
const PER_DRAG = 0.9;
const AT_REST = 2.5;

const random = seeded(12);
const FALLING = Array.from({ length: 54 }, () => ({ at: (0.03 + 0.94 * random()) * Math.PI, late: random(), life: 0.5 + random() * 0.5, size: 2 + random() * 4 }));
const DUST = Array.from({ length: 26 }, () => ({ across: random(), down: random(), size: 1.5 + random() * 2.5, pace: 0.02 + random() * 0.03 }));

const SAID = [34, 33, 33];
const GROUPS = startsOf(SAID);
const EACH = 0.045;
const REST = 0.5;
const HEAPS = [{ x: 486, y: 1262 }, { x: 674, y: 1142 }, { x: 860, y: 1252 }];
const TURN = Math.PI * (3 - Math.sqrt(5));
const GRAINS = SAID.flatMap((count, group) => Array.from({ length: count }, (_, i) => {
  const out = 17.5 * Math.sqrt(i + 0.5);
  return {
    x: HEAPS[group].x + Math.cos(i * TURN) * out + (random() - 0.5) * 6,
    y: HEAPS[group].y + Math.sin(i * TURN) * out + (random() - 0.5) * 6,
    due: (GROUPS[group] + i) * EACH + group * REST,
    size: 3.8 + random() * 2,
    phase: random() * 6.3,
  };
}));

function beam(pen: Pen, sweep: number, strength: number) {
  'worklet';
  const foot = lerp(250, 60, sweep);
  pen.shape([764, 1008, 932, 1008, foot + 330, 1900, foot, 1900], MOON, 0.13 * strength);
  pen.shape([790, 1008, 906, 1008, foot + 262, 1900, foot + 74, 1900], MOON, 0.12 * strength);
}

function millstone(pen: Pen, angle: number) {
  'worklet';
  pen.layer('upper');
  pen.within(STONE.x, STONE.y, 1, STONE.flat, 0, () => pen.turned(STONE.x, STONE.y, angle, 1, () => pen.layer('face', 1, 0, STONE.y - STONE.painted)));
  pen.layer('sheen');
  pen.layer('eye');
  pen.layer('peg', 1, (Math.cos(angle) - 1) * STONE.peg, Math.sin(angle) * STONE.peg * STONE.flat);
}

function dust(pen: Pen, clock: number, wind: number, strength: number) {
  'worklet';
  for (const { across, down, size, pace } of DUST) {
    const y = 1040 + ((down + clock * pace) % 1) * 800, t = (y - 1008) / 892, x = lerp(770, 190, t) + across * lerp(160, 300, t) + Math.sin(clock * 0.7 + across * 9) * 16 + wind * 500;
    pen.dot(x, y, size, MOON, 0.6 * strength);
  }
}

const mill: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const angle = clock * PER_SECOND + grown * PER_DRAG;
  onBlack(pen);
  pen.layer('room');
  beam(pen, 0.4 * grown / length, 1);
  millstone(pen, angle);
  for (const { at, late, life, size } of FALLING) {
    const age = (clock / life + late) % 1, x = STONE.x + Math.cos(at) * STONE.rim, y = STONE.y + 86 + Math.sin(at) * STONE.rim * STONE.flat + age * age * 74;
    pen.shape([x - size, y, x, y - size * 2.2, x + size, y, x, y + size], FLOUR, 0.95 * (1 - age * 0.6));
  }
  dust(pen, clock, wind, 0.8);
  flame(pen, LAMP.x, LAMP.y, LAMP.high, clock, wind);
  lit(pen, LAMP.x, LAMP.y - 50, 470, 0.6, clock);
  pen.layer('edges');
};

const path: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  onBlack(pen);
  pen.layer('path');
  const cloud = ease(0.5 + 0.9 * Math.sin(clock * 0.42 + grown * 0.3)) * 0.34;
  pen.shade(620, 1300, SHADE, SHADE, cloud * 0.5, cloud);
  pen.within(577, 830, 1, 1 + 0.05 * Math.sin(clock * 2.3), 0.13 * Math.sin(clock * 1.5) + 0.05 * Math.sin(clock * 3.7) - wind * 4, () => pen.layer('cloth'));
  for (const { across, down, size, pace } of DUST) {
    const age = (down + clock * pace * 2.4) % 1, x = 1080 - age * 1180 + wind * 700, y = 1420 + across * 380 + Math.sin(clock + down * 9) * 14;
    pen.shape([x, y, x + size * 11, y - size, x + size * 15, y + size * 0.6, x + size * 5, y + size], GRAIN, 0.55 * Math.sin(age * Math.PI));
  }
  pen.layer('edges');
};

const NIGHT_LENGTHS = [4, 4, 4, 7, 4];
const [, , LYING, COUNTED] = startsOf(NIGHT_LENGTHS);
const NIGHT_LONG = NIGHT_LENGTHS.reduce((sum, length) => sum + length, 0);

const night: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const low = since(grown, LYING, 0.4, 3), lamp = lerp(0.72, 0, low), sweep = clamp(0.3 + 0.7 * grown / NIGHT_LONG);
  onBlack(pen);
  pen.layer('room');
  beam(pen, sweep, 1 + 0.5 * low);
  millstone(pen, AT_REST);
  pen.shade(620, 1300, NIGHT, NIGHT, 0.1 + 0.16 * low, 0.18 + 0.24 * low);
  dust(pen, clock, wind, 1 - 0.7 * low);
  flame(pen, LAMP.x, LAMP.y, LAMP.high * lamp, clock, wind);
  if (lamp > 0) lit(pen, LAMP.x, LAMP.y - 50, 430, 0.62 * lamp, clock);
  for (const { x, y, due, size, phase } of GRAINS) {
    const shown = clamp((grown - COUNTED - 0.5 - due) / 0.35);
    if (shown <= 0) continue;
    const drift = Math.sin(clock * 0.8 + phase) * 3 + wind * 160, level = y + (1 - ease(shown)) * 60 + Math.cos(clock * 0.6 + phase) * 3;
    pen.dot(x + drift, level, size * 2.6, GRAIN, 0.16 * shown);
    pen.dot(x + drift, level, size, GRAIN, 0.95 * shown);
  }
  pen.layer('edges');
};

export const tasbihShots = strip([
  ...overPages(0, mill, ['mill'], [5, 5]),
  ...overPages(1, path, ['path'], [4, 4]),
  ...overPages(2, night, ['mill'], NIGHT_LENGTHS),
]);
