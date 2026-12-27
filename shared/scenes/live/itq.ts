import { lerp, type Frame } from './pen';
import { overPages, since, startsOf } from './shots';
import { onBlack, still, stillPages, strip } from './strip';

const SCALE_LENGTHS = [3, 3, 3, 6];
const [, , , WEIGHED] = startsOf(SCALE_LENGTHS);
const PIVOT = { x: 610, y: 950 };
const LEVEL = 0.345;
const GOLD_ARM = { x: -340, y: 122 };
const WEIGHTS_ARM = { x: 280, y: -98 };

const scale: Frame = (pen, { grown }) => {
  'worklet';
  const sunk = since(grown, WEIGHED, 1, 2.6), swing = since(grown, WEIGHED, 2.6, 5.4);
  const turn = lerp(LEVEL, 0, sunk) - 0.05 * Math.sin(swing * Math.PI * 4) * (1 - swing) * (sunk < 1 ? 0 : 1);
  const lifted = (x: number, y: number) => {
    'worklet';
    return [x * Math.cos(turn) - y * Math.sin(turn) - x, x * Math.sin(turn) + y * Math.cos(turn) - y];
  };
  const [goldX, goldY] = lifted(GOLD_ARM.x, GOLD_ARM.y), [weightsX, weightsY] = lifted(WEIGHTS_ARM.x, WEIGHTS_ARM.y);
  onBlack(pen);
  pen.layer('counter');
  pen.layer('weights', 1, weightsX, weightsY);
  pen.layer('gold', 1, goldX, goldY);
  pen.turned(PIVOT.x, PIVOT.y, turn, 1, () => pen.layer('beam'));
  pen.layer('edges');
};

export const itqShots = strip([
  ...overPages(0, still, ['grove'], stillPages(2)),
  ...overPages(1, still, ['palmtop'], stillPages(3)),
  ...overPages(2, still, ['foot'], stillPages(1)),
  ...overPages(3, still, ['charity'], stillPages(3)),
  ...overPages(4, still, ['gift'], stillPages(2)),
  ...overPages(5, still, ['wall'], stillPages(3)),
  ...overPages(6, still, ['bare'], stillPages(4)),
  ...overPages(7, still, ['shoots'], stillPages(1)),
  ...overPages(8, still, ['dug'], stillPages(2)),
  ...overPages(9, still, ['planted'], stillPages(1)),
  ...overPages(10, scale, ['scale'], SCALE_LENGTHS),
  ...overPages(11, still, ['grown'], stillPages(1)),
]);
