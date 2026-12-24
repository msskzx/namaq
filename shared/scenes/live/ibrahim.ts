import { ease, type Frame, type Pen } from './pen';
import { overPages } from './shots';

export const GROUND = 1440;

function sway(pen: Pen, cx: number, cy: number, clock: number, wind: number, size = 1) {
  'worklet';
  const move = (name: string, k: number, phase: number) =>
    pen.within(cx, cy, 1, 1 + Math.sin(clock * 0.8 + phase) * 0.012 * size, Math.sin(clock * 0.65 + phase) * 0.02 * k * size - wind * k, () => pen.layer(name));
  move('back', 0.7, 0);
  return { left: () => move('left', 1, 0.9), right: () => move('right', 1, 1.6), front: () => move('front', 0.8, 2.3) };
}

function whole(pen: Pen, cx: number, cy: number, clock: number, wind: number) {
  'worklet';
  const part = sway(pen, cx, cy, clock, wind);
  pen.layer('trunk');
  part.left();
  part.right();
  pen.within(cx, cy, 1, 1, Math.sin(clock * 0.7 + 1) * 0.012 - wind * 0.5, () => pen.layer('dates'));
  part.front();
}

const palm: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const up = ease(grown / length);
  pen.layer('sky');
  pen.glow(250, 1345 - 90 * up, 620, [[255, 226, 160], [255, 196, 120], [240, 160, 100]], [0.5 + 0.2 * up, 0.2, 0], [0, 0.35, 1]);
  pen.dot(250, 1370 - 130 * up, 52, [255, 240, 205], 1);
  pen.layer('hills');
  pen.within(540, 1480, 1.05 - 0.05 * up, 1.05 - 0.05 * up, 0, () => {
    pen.layer('land');
    whole(pen, 560, 1085, clock, wind);
  });
};

const root: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1.05 - 0.05 * ease(grown / length);
  pen.layer('sky');
  pen.within(540, GROUND, near, near, 0, () => {
    pen.layer('hills');
    pen.layer('soil');
    pen.layer('roots', ease((grown - 0.4) / 3.4));
    whole(pen, 540, 1075, clock, wind);
  });
};

const fruit: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('land');
  const part = sway(pen, 540, 1275, clock, wind, 0.7);
  pen.layer('trunk');
  part.left();
  part.right();
  pen.within(540, 1290, 1, 1, Math.sin(clock * 0.7 + 1) * 0.008 - wind * 0.5, () => {
    pen.layer('young');
    pen.layer('yellow', ease((grown - 1.5) / 3));
    pen.layer('ripe', ease((grown - 5.5) / 3.5));
  });
  part.front();
};

const cut: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const gone = ease((grown - 1.2) / (length - 1.2));
  pen.layer('sky');
  pen.layer('hills');
  pen.layer('soil');
  pen.within(520, 1430, 1, 1, Math.sin(clock * 0.9) * 0.03 - wind * 2, () => {
    pen.layer('vine', 1, -60 * gone, Math.sin(clock * 0.9) * 2);
    pen.layer('vine', gone * 0.45, -60 * gone, Math.sin(clock * 0.9) * 2, 'withered');
  });
};

export const frames = { palm, root, fruit, cut };
export const ibrahimShots = [
  ...overPages(0, palm, ['palm'], [12]),
  ...overPages(1, root, ['root'], [6]),
  ...overPages(2, fruit, ['fruit'], [10]),
  ...overPages(3, cut, ['cut'], [10]),
];
