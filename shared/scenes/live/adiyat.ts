import { clamp, dimmed, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since } from './shots';

export const STONES = [[120, 1400, 130, 46], [900, 1386, 210, 92], [470, 1452, 96, 38], [290, 1600, 250, 118], [760, 1590, 130, 54], [640, 1770, 330, 140], [40, 1800, 190, 84], [1040, 1720, 150, 76]];
const STRUCK = [5, 3, 1, 4, 5, 7, 3, 1];
const GAIT = [0, 0.15, 0.3, 0.48];
const STRIDE = 0.92;
const PACE = 420;
const BEAT = 0.46;
const DAWN = 5.5;
const DUST = 6;
const REACHED = 6.2;
const BARREN = [5, 5, 3];
const BRIGHTENED = 12;
const SHADE: Rgb = [12, 10, 18];
const BOARD: Rgb = [16, 14, 22];
const TRACK: Rgb = [224, 181, 124];
const CLOD: Rgb = [240, 207, 154];
const FLASH: Rgb = [240, 150, 70];
const HOT: Rgb = [255, 241, 196];
const EMBER: Rgb = [246, 180, 87];
const PUFF: Rgb = [255, 230, 184];

const marked = seeded(24);
const MARKS = Array.from({ length: 26 }, () => ({ x: marked() * WIDTH * 1.8, y: 1500 + marked() * 400, long: 120 + marked() * 300, bold: marked() }));
const SPARKS = STRUCK.map((_, k) => {
  const random = seeded(k * 7 + 3);
  return Array.from({ length: 34 }, () => ({ turn: -Math.PI * (0.05 + 0.8 * random()), speed: 380 + random() * 680, life: 0.4 + random() * 0.8, hot: random() < 0.4 }));
});
const blown = seeded(31);
const CLOUD = Array.from({ length: 46 }, (_, i) => ({
  x: 1180 - (i / 46) * 1280 + (blown() - 0.5) * 160, y: 1560 - Math.pow(blown(), 1.5) * 470, kind: Math.floor(blown() * 3), late: blown(), turn: blown() * Math.PI * 2,
})).sort((a, b) => a.y - b.y);

function out(t: number) {
  'worklet';
  return 1 - Math.pow(1 - clamp(t), 3);
}

function print(pen: Pen, name: string, x: number, y: number, size: number, turn: number, alpha: number) {
  'worklet';
  pen.turned(x, y, turn, 1, () => pen.within(x, y, size, size * 0.62, 0, () => pen.layer(name, alpha, x, y)));
}

const run: Frame = (pen, { clock, wind }) => {
  'worklet';
  const time = clock + wind * 3 + STRIDE * 4, gone = time * PACE;
  pen.shade(0, HEIGHT, BOARD, BOARD, 1, 1);
  pen.layer('sky');
  for (const [name, speed] of [['far', 0.12], ['near', 0.55]] as const)
    for (const tile of [-1, 0]) pen.layer(name, 1, ((gone * speed) % WIDTH) + tile * WIDTH);
  for (const { x, y, long, bold } of MARKS) {
    const at = ((x + gone * (0.7 + ((y - 1500) / 400) * 0.9)) % (WIDTH * 1.8)) - 460;
    pen.streaks([at, y, at + long, y + 3], 1.6 + bold * 2, TRACK, 0.25 + bold * 0.4);
  }
  const first = Math.floor(time / STRIDE) - 4;
  for (let k = first; k <= first + 4; k++)
    for (let i = 0; i < GAIT.length; i++) {
      const age = time - (k + GAIT[i]) * STRIDE;
      if (age < 0) continue;
      const x = 350 - i * 66 + age * PACE, y = 1650 + (i % 2) * 88, burst = age / 0.75;
      print(pen, 'print', x, y, 1.35, -1.57, clamp(1.3 - age / 2.4));
      if (burst >= 1) continue;
      const clods: number[] = [];
      for (let j = 0; j < 9; j++) {
        const turn = -0.5 - j * 0.24, reach = 26 + out(burst) * (46 + ((j * 37) % 40));
        clods.push(x + Math.cos(turn) * reach, y + Math.sin(turn) * reach * 0.7, x + Math.cos(turn) * (reach + 20), y + Math.sin(turn) * (reach + 20) * 0.7);
      }
      pen.streaks(clods, 2.6, CLOD, (1 - burst) * 0.8);
    }
  dimmed(pen, SHADE, 0.6);
};

const sparks: Frame = (pen, { clock, wind }) => {
  'worklet';
  pen.layer('stones');
  const now = Math.floor(clock / BEAT);
  for (let k = Math.max(0, now - 3); k <= now; k++) {
    const age = clock - k * BEAT - (k % 2) * 0.06;
    if (age < 0 || age > 1.3) continue;
    const [x, foot, , high] = STONES[STRUCK[k % STRUCK.length]], y = foot - high * 0.8;
    pen.glow(x, y, 260, [FLASH, FLASH], [0.22 * Math.exp(-age * 3) * clamp(age * 9), 0], [0, 1]);
    for (const { turn, speed, life, hot } of SPARKS[k % SPARKS.length]) {
      const u = age / life;
      if (u >= 1) continue;
      const ends: number[] = [];
      for (const each of [Math.max(0, age - 0.075), age]) {
        const flown = speed * each * (1 - each * 0.25);
        ends.push(x + Math.cos(turn) * flown + wind * 900 * each, y + Math.sin(turn) * flown + 420 * each * each);
      }
      pen.streaks(ends, 2 + 4.5 * (1 - u), hot ? HOT : EMBER, (1 - u) * 0.95);
    }
  }
  dimmed(pen, SHADE, 0.6);
};

const dawn: Frame = (pen, { grown }) => {
  'worklet';
  const lit = since(grown, 0, 0.6, 4.2), closer = 1 + 0.1 * ease(grown / DAWN);
  pen.within(540, 1430, closer, closer, 0, () => {
    pen.layer('early');
    pen.layer('day', lit);
    for (let i = 0; i < 15; i++) {
      const age = grown - 0.5 - i * 0.32;
      if (age < 0) continue;
      const far = Math.pow(i / 15, 0.8), size = lerp(1.35, 0.2, far);
      const x = lerp(330, 545, far) + Math.sin(i / 3) * 40 * (1 - far) + (i % 2 ? 48 : -48) * size, y = lerp(1890, 1490, far);
      print(pen, 'dim', x, y, size, 0.35 * (1 - far), clamp(age * 5));
      print(pen, 'print', x, y, size, 0.35 * (1 - far), clamp(age * 5) * lit);
    }
  });
  dimmed(pen, SHADE, 0.55);
};

const dust: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('plain');
  for (const { x, y, kind, late, turn } of CLOUD) {
    const age = (grown - 0.2 - (1 - x / 1280) * DUST * 0.45 - late * 0.5) / 3.2;
    if (age <= 0) continue;
    const risen = out(age), at = x + 40 * age + wind * 260 * (0.4 + late), up = lerp(1590, y, risen) - age * 14 + Math.sin(clock * 0.5 + turn) * 6;
    pen.turned(at, up, turn + age * 0.22 + Math.sin(clock * 0.3 + late * 6) * 0.05, 0.35 + 0.85 * risen + age * 0.05, () => pen.layer(`puff${kind}`, 0.72 * clamp(age * 3), at, up));
  }
  dimmed(pen, SHADE, 0.6);
};

const midst: Frame = (pen, { grown }) => {
  'worklet';
  const closer = 1 + 0.1 * ease(grown / REACHED);
  pen.within(540, 1350, closer, closer, 0, () => {
    pen.layer('camp');
    for (let i = 0; i < 18; i++) {
      const age = grown - 0.4 - i * 0.25;
      if (age < 0) continue;
      const far = Math.pow(i / 17, 0.75), size = lerp(1.35, 0.16, far), y = lerp(1880, 1368, far), x = 540 + (i % 2 ? 52 : -52) * size, burst = age / 1.5;
      print(pen, 'print', x, y, size, 0, clamp(age * 5));
      if (burst >= 1) continue;
      const rise: number[] = [], reach = (20 + out(burst) * 54) * size;
      for (let j = 0; j < 6; j++) for (const turn of [-0.4 - j * 0.45, -0.14 - j * 0.45]) rise.push(x + Math.cos(turn) * reach, y + Math.sin(turn) * reach);
      pen.streaks(rise, 2.2, PUFF, (1 - burst) * 0.6);
    }
  });
  dimmed(pen, SHADE, 0.6);
};

const barren: Frame = (pen, { grown }) => {
  'worklet';
  const farther = 1.08 - 0.08 * ease(grown / BRIGHTENED);
  pen.within(540, 1320, farther, farther, 0, () => {
    pen.layer('low');
    pen.layer('high', since(grown, 0, 1, BRIGHTENED - 1));
  });
  dimmed(pen, SHADE, 0.55);
};

export const adiyatShots = [
  ...overPages(0, run, ['run'], [2]),
  ...overPages(1, sparks, ['sparks'], [2]),
  ...overPages(2, dawn, ['dawn'], [DAWN]),
  ...overPages(3, dust, ['dust'], [DUST]),
  ...overPages(4, midst, ['midst'], [REACHED]),
  ...overPages(5, barren, ['barren'], BARREN),
];
