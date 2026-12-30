import type { Frame } from './pen';
import { overPages } from './shots';

const painted: Frame = pen => {
  'worklet';
  pen.layer('painted');
};

const STILL = 0;

export const farshShots = [
  ...overPages(0, painted, ['sky'], [STILL]),
  ...overPages(1, painted, ['plain'], [STILL]),
  ...overPages(2, painted, ['palms'], [STILL]),
  ...overPages(3, painted, ['night'], [STILL, STILL]),
];
