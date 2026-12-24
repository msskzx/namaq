import { ease, seeded, type Frame, type Pen } from './pen';
import { overPages } from './shots';

const falling = seeded(23);
const DROPS = Array.from({ length: 300 }, () => [falling(), falling(), 0.8 + falling() * 0.5, falling()]);

function sunAt(pen: Pen, y: number) {
  'worklet';
  pen.glow(905, y, 560, [[255, 236, 190], [255, 214, 150], [255, 200, 140]], [0.5, 0.2, 0], [0, 0.35, 1]);
  pen.layer('disc', 1, 795, y - 110);
}

const shade: Frame = (pen, { grown, length }) => {
  'worklet';
  pen.layer('shade');
  pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.34 * ease(grown / length), 0.14 * ease(grown / length), 0], [0, 0.4, 1]);
};

const sun: Frame = (pen, { grown }) => {
  'worklet';
  const up = ease(grown / 4.5);
  pen.layer('shade');
  pen.layer('low', up);
  pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.34 * (1 - up), 0.14 * (1 - up), 0], [0, 0.4, 1]);
  pen.within(905, 1150, 1, 1, 0, () => pen.layer('disc', ease(grown / 2.2), 905 - 110, 1150 - 110 - 40 * up));
  pen.glow(905, 1110, 560, [[255, 236, 190], [255, 214, 150], [255, 200, 140]], [0.5 * up, 0.2 * up, 0], [0, 0.35, 1]);
};

const drawn: Frame = (pen, { grown, length }) => {
  'worklet';
  const up = grown / (length * 0.9);
  pen.layer('low');
  pen.layer('morning', ease(up * 3));
  pen.layer('higher', ease(up * 3 - 1));
  pen.layer('high', ease(up * 3 - 2));
  sunAt(pen, 1110 - 160 * ease(up));
};

const night: Frame = (pen, { grown, length }) => {
  'worklet';
  pen.layer('night');
  const day = ease((grown - length * 0.66) / (length * 0.3));
  pen.layer('shade', day);
  pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.4 * day, 0.17 * day, 0], [0, 0.4, 1]);
};

const wind: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('bare');
  const come = (wait: number) => ease((grown - wait) / 5);
  const falling = ease((grown - 5) / 2.5),
    ends: number[] = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > falling) continue;
    const down = (phase + clock * speed * 0.6) % 1,
      y = 1120 + down * 800,
      x = u * 1240 - 60 - down * (90 - wind * 800),
      l = 40 + speed * 36;
    ends.push(x, y, x - l * (0.12 - wind), y + l);
  }
  pen.streaks(ends, 3, [232, 242, 250], 0.6);
  pen.layer('b0', 1, -760 * (1 - come(0)) + Math.sin(clock * 0.3) * 10 + wind * 160);
  pen.layer('b1', 1, -1240 * (1 - come(0.8)) - Math.sin(clock * 0.26) * 12 + wind * 200);
  pen.layer('b2', 1, -980 * (1 - come(1.6)) + Math.sin(clock * 0.22) * 14 + wind * 240);
};

const alive: Frame = (pen, { grown }) => {
  'worklet';
  pen.layer('bare');
  pen.layer('green', ease((grown - 0.8) / 5));
};

export const frames = { shade, sun, drawn, night, wind, alive };
export const zillShots = [
  ...overPages(0, shade, ['shade'], [10]),
  ...overPages(1, sun, ['shade', 'sun'], [5.5]),
  ...overPages(2, drawn, ['sun', 'drawn'], [8.4]),
  ...overPages(3, night, ['shade', 'night'], [12]),
  ...overPages(4, wind, ['wind'], [8]),
  ...overPages(5, alive, ['alive'], [6.5]),
];
