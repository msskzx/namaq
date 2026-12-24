import { ease, type Frame, type Pen } from './pen';
import { overPages } from './shots';

const PLACES = [['right-back', 900, 1430, 0.4], ['left-back', 160, 1430, 1.7], ['right-front', 900, 1600, 2.6], ['left-front', 160, 1600, 3.5]] as const;
const RIPE = 10.5;

function bend(pen: Pen, name: string, cx: number, base: number, k: number, clock: number, phase: number, wind: number, also?: () => void) {
  'worklet';
  pen.within(cx, base, 1, 1, Math.sin(clock * 0.75 + phase) * 0.012 * k - wind * k, () => {
    pen.layer(name);
    also?.();
  });
}

const gardens: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1.04 - 0.04 * ease(grown / length),
    ripe = ease((grown - RIPE) / 3);
  pen.layer('paper');
  pen.within(540, 1500, near, near, 0, () => {
    for (const name of ['lake', 'hills', 'wall', 'meadow', 'houses', 'channel']) pen.layer(name);
    for (const [name, cx, base, phase] of PLACES) bend(pen, name, cx, base, 1, clock, phase, wind, () => pen.layer(`${name}-fruit`, ripe));
  });
};

const flood: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const broke = ease((grown - 1) / 1.4);
  pen.layer('paper');
  pen.layer('lake', 1 - broke);
  pen.layer('hills');
  pen.layer('wall', 1 - broke);
  pen.layer('broken', broke);
  pen.layer('meadow');
  pen.layer('spout', ease((grown - 1.5) / 1.4), Math.sin(clock * 1.1) * 4);
  const wave = (i: number) => {
    const come = ease((grown - 2.1 - i * 0.85) / 2.6);
    pen.layer(`wave${i}`, ease((grown - 2.1 - i * 0.85) / 1.5), Math.sin(clock * 0.45 + i * 1.7) * 60 + wind * 300, -130 * (1 - come) + Math.sin(clock * 0.8 + i) * 7);
  };
  bend(pen, 'right-back', 900, 1430, 2, clock, 0.4, wind);
  bend(pen, 'left-back', 160, 1430, 2, clock, 1.7, wind);
  wave(0);
  pen.layer('houses');
  wave(1);
  bend(pen, 'right-front', 900, 1600, 2.4, clock, 2.6, wind);
  bend(pen, 'left-front', 160, 1600, 2.4, clock, 3.5, wind);
  wave(2);
  wave(3);
};

const bitter: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1.03 - 0.03 * ease(grown / length);
  pen.layer('paper');
  pen.within(540, 1500, near, near, 0, () => {
    for (const name of ['hills', 'broken', 'meadow', 'cracks']) pen.layer(name);
    bend(pen, 'thorn0', 170, 1600, 0.6, clock, 0, wind);
    bend(pen, 'tamarisk', 890, 1580, 2, clock, 1, wind);
    bend(pen, 'lote', 400, 1770, 1, clock, 2, wind);
    bend(pen, 'thorn1', 760, 1740, 0.6, clock, 3, wind);
  });
};

const ruin: Frame = (pen, { grown, length, clock, wind }) => {
  'worklet';
  const near = 1 + 0.03 * ease(grown / length);
  pen.layer('paper');
  pen.within(540, 1500, near, near, 0, () => {
    for (const name of ['hills', 'meadow', 'cracks', 'left', 'right']) pen.layer(name);
    bend(pen, 'thorn', 640, 1690, 0.7, clock, 0, wind);
  });
};

export const frames = { gardens, flood, bitter, ruin };
export const sabaShots = [
  ...overPages(0, gardens, ['gardens'], [14.2, 11.4]),
  ...overPages(1, flood, ['flood'], [8.2]),
  ...overPages(2, bitter, ['bitter'], [8]),
  ...overPages(3, ruin, ['ruin'], [8]),
];
