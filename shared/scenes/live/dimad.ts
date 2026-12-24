import { clamp, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, shaded, since } from './shots';

const PAGE = 6;
export const DEPTH = 5400;
export const KELP = Array.from({ length: 5 }, (_, i) => [[90, 5180, 430], [250, 5230, 300], [812, 5200, 520], [930, 5160, 380], [1030, 5220, 300]][i]);
const WAVES = [0.6, 2.4, 4.2];
const GLINT: Rgb = [255, 230, 173];
const WARM: Rgb = [255, 201, 131];

const random = seeded(31);
const PATH = Array.from({ length: 96 }, (_, i) => ({ depth: Math.pow(i / 96, 1.35), side: random() * 2 - 1, size: random(), turn: i * 1.7 }));

function glints(pen: Pen, top: number, bottom: number, clock: number) {
  'worklet';
  for (let kind = 0; kind < 2; kind++) {
    for (let band = 0; band < 3; band++) {
      const ends: number[] = [];
      PATH.forEach(({ depth, side, size, turn }, i) => {
        if (Math.floor(depth * 2.99) !== band || (i % 3 === 0 ? 1 : 0) !== kind) return;
        const x = 540 + side * (24 + depth * 150), y = lerp(top, bottom, depth) + 4, half = Math.max(5, 16 + depth * 74 * size * size + Math.sin(clock * 0.8 + turn) * 6);
        ends.push(x - half, y, x + half, y);
      });
      pen.streaks(ends, 4 + band * 4, kind ? WARM : GLINT, 0.75 - band * 0.16);
    }
  }
}

const nearing = (name: string, from: number, to: number, x: number, y: number, pages: number): Frame => (pen, { grown }) => {
  'worklet';
  const z = lerp(from, to, ease(grown / (PAGE * pages)));
  pen.within(x, y, z, z, 0, () => pen.layer(name));
};

const lane: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const z = lerp(1.02, 1.12, ease(grown / (PAGE * 3)));
  pen.within(470, 1250, z, z, 0, () => {
    pen.layer('lane');
    pen.within(170, 1100, 1 + Math.sin(clock * 0.9) * 0.03 + Math.abs(wind) * 0.6, 1 + Math.sin(clock * 1.3 + 1) * 0.012, Math.sin(clock * 1.1) * 0.035 + wind * 1.4, () => pen.layer('cloth'));
  });
};

const shore: Frame = (pen, { grown, wind }) => {
  'worklet';
  const z = lerp(1, 1.06, ease(grown / PAGE));
  let wash = 0;
  pen.within(540, 1300, z, z, 0, () => {
    pen.layer('shore');
    for (const begins of WAVES) {
      const along = (grown * 1.25 - begins) / 2.6;
      if (along > 0 && along < 1.35) {
        const near = Math.pow(clamp(along), 1.6), tall = lerp(0.07, 1, Math.sin(clamp(along) * Math.PI * 0.62));
        const y = lerp(1030, 1570, near), foam = ease((along - 0.45) / 0.4), alpha = clamp((1.35 - along) / 0.3);
        pen.within(540, 1500, 1.04, tall, wind * 0.6, () => {
          pen.layer('wave', alpha, 0, (y - 1500) / tall);
          pen.layer('foam', alpha * foam, 0, (y - 1500) / tall);
        });
      }
      const drawn = (grown * 1.25 - begins - 2.1) / 2.2;
      if (drawn > 0 && drawn < 1) wash = Math.max(wash, Math.sin(drawn * Math.PI));
    }
    pen.layer('sand', 1, 0, -wash * 70);
  });
};

const deep: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const down = lerp(0, 1920 - DEPTH, ease((grown - 1) / (PAGE * 1.55))), light = since(grown, PAGE, 2.6, 2.6);
  pen.layer('upper', 1, 0, down);
  if (down > -1700) glints(pen, 950 + down, 1105 + down, clock);
  if (down < -1100) pen.layer('lower', 1, 0, down);
  if (light > 0) pen.layer('lit', light, 0, down);
  for (let i = 0; i < KELP.length; i++) {
    const [x, y] = KELP[i];
    if (y + down < 2400) pen.within(x, y + down, 1, 1, Math.sin(clock * 0.8 + i * 1.9) * 0.06 + wind * 1.5, () => pen.layer(`kelp${i}`, 1, 0, down));
  }
};

const sunrise: Frame = (pen, { grown, clock }) => {
  'worklet';
  const risen = ease(grown / (PAGE * 2)), z = lerp(1.1, 1, risen);
  pen.within(540, 1090, z, z, 0, () => {
    pen.layer('sky');
    pen.layer('sun', 1, 0, lerp(115, 0, risen));
    pen.layer('sea');
    glints(pen, 1090, 1920, clock);
  });
};

const door: Frame = (pen, { grown }) => {
  'worklet';
  const lit = ease(grown / (PAGE - 1)), z = lerp(1.13, 1.02, lit);
  pen.within(660, 1520, z, z, 0, () => {
    pen.layer('door');
    pen.layer('lit', lit);
  });
};

export const dimadShots = shaded([
  ...overPages(0, nearing('windy', 1, 1.12, 540, 1300, 2), ['wind'], [PAGE, PAGE]),
  ...overPages(1, lane, ['lane'], [PAGE, PAGE, PAGE]),
  ...overPages(2, nearing('still', 1.12, 1.02, 540, 1300, 2), ['calm'], [PAGE, PAGE]),
  ...overPages(3, shore, ['shore'], [PAGE]),
  ...overPages(4, deep, ['deep'], [PAGE, PAGE]),
  ...overPages(5, sunrise, ['sunrise'], [PAGE, PAGE]),
  ...overPages(6, nearing('terraces', 1.12, 1, 600, 1400, 1), ['sarat'], [PAGE]),
  ...overPages(7, nearing('packs', 1, 1.1, 620, 1450, 1), ['packs'], [PAGE]),
  ...overPages(8, door, ['door'], [PAGE]),
], [6, 10, 18], 1);
