import { HEIGHT, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf, type Shot } from './shots';

const VOID: Rgb = [6, 7, 10];
const EMBER: Rgb = [234, 44, 21];
const PALE: Rgb = [255, 243, 214];
const GLOW: Rgb = [255, 110, 70];
const NIGHT: Rgb = [10, 18, 34];

const HALL = { x: 540, y: 1376, turn: -0.085, size: 0.95 };
const HEARTH = { x: 515, y: 1470 };
const DRAWINGS = 12;
const BENDS = 18;
const TONGUES = [[-150, 48, 300, 60], [-95, 72, 520, 120], [-30, 96, 720, 190], [55, 88, 640, 230], [118, 62, 470, 190], [168, 40, 270, 120], [0, 190, 260, 30]].map(([x, wide, high, lean], i) => {
  const random = seeded(i + 3), torn = () => Array.from({ length: BENDS + 1 }, () => (random() - 0.5) * 7);
  return { x, wide, high, lean, phase: i + 3, left: torn(), right: torn() };
});
const COATS: { colour: Rgb; x: number; wide: number; high: number; lean: number }[] = [
  { colour: [74, 10, 36], x: 1, wide: 1.13, high: 1.05, lean: 1.03 },
  { colour: [179, 20, 15], x: 1, wide: 1.05, high: 1, lean: 1 },
  { colour: [242, 55, 26], x: 0.92, wide: 0.78, high: 0.82, lean: 0.82 },
  { colour: [255, 154, 61], x: 0.8, wide: 0.52, high: 0.58, lean: 0.55 },
  { colour: [255, 241, 204], x: 0.68, wide: 0.42, high: 0.42, lean: 0.36 },
];
const flung = seeded(81);
const SPARKS = Array.from({ length: 46 }, () => ({ x: (flung() - 0.4) * 520, late: flung(), life: 1.4 + flung() * 2.2, high: 420 + flung() * 520, long: 8 + flung() * 26, bold: 2 + flung() * 5, pale: flung() < 0.25 }));

function onBlack(pen: Pen) {
  'worklet';
  pen.shade(0, HEIGHT, VOID, VOID, 1, 1);
}

function fire(pen: Pen, clock: number, wind: number) {
  'worklet';
  const time = Math.floor(clock * DRAWINGS) / DRAWINGS;
  for (const coat of COATS)
    for (const { x, wide, high, lean, phase, left, right } of TONGUES) {
      const w = wide * coat.wide, h = high * coat.high * (1 + 0.09 * Math.sin(time * 5.1 + phase * 1.7)), bent = lean * coat.lean * (1 + 0.16 * Math.sin(time * 2.3 + phase)) + wind * 1400;
      const up: number[] = [], down: number[] = [];
      for (let i = 0; i <= BENDS; i++) {
        const t = i / BENDS, half = w * Math.pow(1 - t, 0.75) * (1 + 0.5 * Math.sin(t * 4.2 + phase)) * (t < 0.06 ? 0.75 : 1);
        const at = HEARTH.x + x * coat.x + bent * Math.pow(t, 1.5) + Math.sin(t * 6 + phase - time * 4.4) * w * 0.34 * t, y = HEARTH.y - h * t;
        up.push(at - half + left[i], y);
        down.unshift(at + half + right[i], y);
      }
      pen.shape([...up, ...down], coat.colour, 1);
    }
  for (const { x, late, life, high, long, bold, pale } of SPARKS) {
    const age = (time / life + late) % 1, y = HEARTH.y - 80 - age * high, at = HEARTH.x + x * (1 - age * 0.4) + age * age * 300 + Math.sin(age * 9 + late * 7) * 24 + wind * 900 * age;
    pen.shape([at, y, at + bold, y - long * 0.4, at + long * 0.7, y - long, at - bold * 0.4, y - long * 0.5], pale ? PALE : EMBER, 1 - age * age);
  }
}

const hall: Frame = (pen, { clock, wind }) => {
  'worklet';
  onBlack(pen);
  pen.layer('still');
  pen.clipped([0, 700, 1080, 770, 1080, 1800, 0, 1882], () => pen.turned(HALL.x, HALL.y, HALL.turn, HALL.size, () => fire(pen, clock, wind)));
  pen.glow(560, 1200, 620, [GLOW, GLOW], [0.3 + 0.05 * Math.sin(clock * 5) * Math.sin(clock * 3.1), 0], [0, 1]);
};

const DOOR_LENGTHS = [4, 4, 6];
const [, , THROWN] = startsOf(DOOR_LENGTHS);
const HINGE = { leaf: 700, swung: 748, middle: 1000 };
const LOCK = { x: 370, y: 1571, closed: -0.2 };

const door: Frame = (pen, { grown }) => {
  'worklet';
  const freed = since(grown, THROWN, 0.3, 0.9), opened = since(grown, THROWN, 1.3, 2.6), turned = Math.cos(opened * Math.PI);
  onBlack(pen);
  pen.layer('room');
  pen.layer('light', opened);
  if (turned > 0.01) pen.within(HINGE.leaf, HINGE.middle, turned, 1, 0, () => pen.layer('leaf'));
  if (turned < -0.01) pen.within(HINGE.swung, HINGE.middle, -turned, 1, 0, () => pen.layer('swung'));
  pen.layer('iron');
  pen.turned(LOCK.x, LOCK.y, lerp(LOCK.closed, 0, freed), 1, () => pen.layer('jaw'));
  pen.layer('pin');
  pen.shade(0, HEIGHT, VOID, VOID, 0.42 * (1 - opened), 0.3 * (1 - opened));
  pen.layer('edges');
};

const still: Frame = pen => {
  'worklet';
  onBlack(pen);
  pen.layer('still');
};

const promise: Frame = pen => {
  'worklet';
  onBlack(pen);
  pen.layer('still', 1, 0, 0, 'dusk');
  pen.shade(0, HEIGHT, NIGHT, NIGHT, 0.1, 0.1);
};

const STILL = 3;
const pages = (count: number) => Array.from({ length: count }, () => STILL);
const strip = (shots: Shot[]): Shot[] => shots.map(shot => ({ ...shot, below: true }));

export const salmanShots = strip([
  ...overPages(0, hall, ['hall'], pages(3)),
  ...overPages(1, still, ['estate'], pages(2)),
  ...overPages(2, still, ['church'], pages(3)),
  ...overPages(0, hall, ['hall'], pages(2)),
  ...overPages(3, door, ['door'], DOOR_LENGTHS),
  ...overPages(4, still, ['sham'], pages(1)),
  ...overPages(5, still, ['vault'], pages(3)),
  ...overPages(6, still, ['lamp'], pages(3)),
  ...overPages(7, still, ['mosul'], pages(2)),
  ...overPages(8, still, ['nasibin'], pages(1)),
  ...overPages(9, still, ['ammuriyah'], pages(2)),
  ...overPages(10, promise, ['promise'], pages(2)),
  ...overPages(11, still, ['wadi'], pages(2)),
  ...overPages(12, still, ['promise'], pages(1)),
]);
