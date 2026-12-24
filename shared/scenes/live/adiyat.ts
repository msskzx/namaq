import { clamp, dimmed, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since } from './shots';

export const STONES = [[120, 1400, 130, 46], [900, 1386, 210, 92], [470, 1452, 96, 38], [290, 1600, 250, 118], [760, 1590, 130, 54], [640, 1770, 330, 140], [40, 1800, 190, 84], [1040, 1720, 150, 76]];
export const FAR = 1190;
export const LOW = 1640;
export const CAMP = { x: 450, y: 1480, r: 240 };
const STRUCK = [7, 1, 4, 5, 2, 3, 5, 1];
const BEAT = 0.46;
const CROSSED = 7;
const SWEPT = 5;
const DAWN = 5.5;
const DUST = 6;
const REACHED = 6.2;
const BARREN = [5, 5, 3];
const BRIGHTENED = 12;
const SHADE: Rgb = [12, 10, 18];
const FLASH: Rgb = [240, 150, 70];
const HOT: Rgb = [255, 241, 196];
const EMBER: Rgb = [246, 180, 87];
const SUNRISE: Rgb = [255, 190, 116];

const SPARKS = STRUCK.map((_, k) => {
  const random = seeded(k * 7 + 3);
  return Array.from({ length: 34 }, () => ({ turn: -Math.PI * (0.05 + 0.8 * random()), speed: 380 + random() * 680, life: 0.4 + random() * 0.8, hot: random() < 0.4 }));
});
const blown = seeded(31);
const GRAINS = Array.from({ length: 64 }, () => ({ aside: blown() * 2 - 1, up: blown(), size: 0.55 + Math.pow(blown(), 1.6) * 0.9, turn: blown() * Math.PI * 2, kind: Math.floor(blown() * 3) }));
const TOWER = Array.from({ length: 60 }, (_, i) => {
  const along = i / 60, high = Math.pow(blown(), 1.25);
  return { x: 1190 - along * 1010 + (blown() - 0.5) * 150, y: LOW + 60 - high * lerp(940, 190, Math.pow(along, 0.8)), late: blown(), size: 0.42 + Math.pow(blown(), 1.5) * 0.75, turn: blown() * Math.PI * 2, kind: blown() < 0.75 - high * 0.75 ? 2 : Math.floor(blown() * 2) };
}).sort((a, b) => a.y - b.y);
const BANK = Array.from({ length: 72 }, (_, i) => {
  const aside = (i / 71) * 2 - 1, up = blown(), ridge = 0.62 + 0.24 * Math.sin(aside * 2.6 + 0.9) + 0.14 * Math.sin(aside * 7.4);
  return { aside: aside + (blown() - 0.5) * 0.06, up: up * ridge, size: 0.36 + Math.pow(blown(), 1.5) * 0.62, turn: blown() * Math.PI * 2, kind: up < 0.3 ? 2 : Math.floor(blown() * 2) };
}).sort((a, b) => b.up - a.up);
const WAY = [[1240, 900], [980, 960], [690, 1150], [CAMP.x, CAMP.y]];
const wayAt = (u: number) => {
  const [a, b, c, d] = WAY, v = 1 - u;
  return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]);
};
const TRAIL = Array.from({ length: 58 }, (_, i) => {
  const along = i / 57, [x, y] = wayAt(along), wide = lerp(120, 78, along);
  return { along, x: x + (blown() - 0.5) * wide * 1.5, y: y + (blown() - 0.5) * wide * 1.5, size: lerp(1.15, 0.72, along) * (0.6 + blown() * 0.6), turn: blown() * Math.PI * 2, kind: Math.floor(blown() * 3) };
}).sort((a, b) => a.y - b.y);

function out(t: number) {
  'worklet';
  return 1 - Math.pow(1 - clamp(t), 3);
}

function puff(pen: Pen, kind: number, x: number, y: number, size: number, turn: number, alpha: number) {
  'worklet';
  if (alpha > 0.01) pen.turned(x, y, turn, size, () => pen.layer(`puff${kind}`, alpha, x, y));
}

function trailing(pen: Pen, clock: number, many: number, lasts: number, place: (age: number, grain: (typeof GRAINS)[number]) => readonly [number, number, number]) {
  'worklet';
  const born = (clock / lasts) * many, last = Math.floor(born);
  for (let j = many - 1; j >= 0; j--) {
    const age = (j + born - last) / many, grain = GRAINS[(((last - j) % 64) + 64) % 64];
    const [x, y, size] = place(age, grain);
    puff(pen, grain.kind, x, y, size * grain.size, Math.sin(grain.turn + age * 2.4) * 0.22, clamp(age * 9) * clamp((1 - age) * 3.2));
  }
}

const run: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const head = lerp(900, 330, ease(grown / CROSSED)), near = lerp(0.7, 1.25, ease(grown / CROSSED)), foot = lerp(1236, 1300, ease(grown / CROSSED));
  pen.layer('night');
  trailing(pen, clock, 40, 12, (age, { aside, up }) => {
    'worklet';
    return [head + (Math.pow(age, 0.9) * 760 + aside * 16) * near + wind * 200 * age, foot - (12 + Math.pow(age, 0.6) * (24 + up * 70)) * near, lerp(0.2, 0.62, Math.pow(age, 0.5)) * near] as const;
  });
  dimmed(pen, SHADE, 0.6);
};

const sparks: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const front = lerp(1240, 60, ease(grown / SWEPT));
  pen.layer('ground');
  for (let i = 0; i < 40; i++) {
    const { aside, up, size, turn, kind } = GRAINS[i], x = 1220 - (i / 40) * 1300 + aside * 60, came = clamp((x - front) / 260);
    if (came <= 0) continue;
    puff(pen, kind, x + Math.sin(clock * 0.35 + turn) * 26 + wind * 240, 1560 - out(came) * (60 + up * 330) + Math.sin(clock * 0.5 + turn * 2) * 12, size * lerp(0.4, 1, out(came)), Math.sin(clock * 0.22 + turn) * 0.2, came * 0.9);
  }
  pen.layer('stones');
  const now = Math.floor(clock / BEAT);
  for (let k = Math.max(0, now - 3); k <= now; k++) {
    const age = clock - k * BEAT - (k % 2) * 0.06;
    if (age < 0 || age > 1.3) continue;
    const [x, foot, , high] = STONES[STRUCK[k % STRUCK.length]], y = foot - high * 0.8;
    if (x < front - 120) continue;
    pen.glow(x, y, 420, [FLASH, FLASH, FLASH], [0.42 * Math.exp(-age * 3) * clamp(age * 9), 0.13 * Math.exp(-age * 3) * clamp(age * 9), 0], [0, 0.4, 1]);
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

const dawn: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const lit = since(grown, 0, 0.4, 4.2), near = ease(grown / DAWN), closer = 1 + 0.06 * near;
  pen.layer('early');
  pen.layer('day', lit);
  pen.glow(540, 1230, 620, [SUNRISE, SUNRISE], [0.5 * lit, 0], [0, 1]);
  pen.within(540, 1330, 1.7, 1, 0, () => {
    for (const { aside, up, size, turn, kind } of BANK) {
      const x = 540 + aside * lerp(70, 400, near) + Math.sin(clock * 0.4 + turn) * 5 + wind * 80;
      const y = lerp(1326, 1408, near) - up * lerp(42, 250, near) + Math.sin(clock * 0.6 + turn) * 4;
      puff(pen, kind, x, y, size * lerp(0.2, 0.9, near), Math.sin(clock * 0.3 + turn) * 0.12, lerp(0.4, 1, lit));
    }
  });
  pen.within(540, 1500, closer, closer, 0, () => {
    pen.layer('dim');
    pen.layer('lit', lit * 0.8);
  });
  dimmed(pen, SHADE, 0.55);
};

const dust: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('plain');
  for (const { x, y, size, kind, late, turn } of TOWER) {
    const age = (grown - (1 - x / 1200) * DUST * 0.4 - late * 0.6 + 0.3) / 2.8;
    if (age <= 0) continue;
    const risen = out(age), at = x + (1 - risen) * 190 + wind * 260 * (0.4 + late) + Math.sin(clock * 0.3 + turn) * 14, up = lerp(LOW + 60, y, risen) + Math.sin(clock * 0.45 + turn * 2) * 9;
    puff(pen, kind, at, up, size * lerp(0.35, 1.1, risen), Math.sin(clock * 0.2 + turn) * 0.2, clamp(age * 4));
  }
  dimmed(pen, SHADE, 0.6);
};

const midst: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const closer = 1 + 0.09 * ease(grown / REACHED), head = ease((grown + 1) / (REACHED - 0.6));
  pen.within(CAMP.x, CAMP.y, closer, closer, 0, () => {
    pen.layer('land');
    for (const { along, x, y, size, kind, turn } of TRAIL) {
      const age = (head - along) * 6;
      if (age <= 0) continue;
      const risen = out(age);
      puff(pen, kind, x + Math.sin(clock * 0.35 + turn) * 8 + wind * 90, y + Math.cos(clock * 0.3 + turn) * 8, size * lerp(0.3, 1, risen) * (1 + 0.05 * Math.sin(clock * 0.5 + turn)), Math.sin(clock * 0.25 + turn) * 0.2, clamp(age * 3));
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
  ...overPages(0, run, ['run'], [CROSSED]),
  ...overPages(1, sparks, ['sparks'], [SWEPT]),
  ...overPages(2, dawn, ['dawn'], [DAWN]),
  ...overPages(3, dust, ['dust'], [DUST]),
  ...overPages(4, midst, ['midst'], [REACHED]),
  ...overPages(5, barren, ['barren'], BARREN),
];
