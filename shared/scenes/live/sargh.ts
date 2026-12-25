import type { Frame } from './pen';
import { overPages } from './shots';
import { onBlack, still, stillPages, strip } from './strip';

const GROUND = { top: 1060, deep: 860, rows: 30, curve: 1.5 };
const EDGES = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 31];
export const GRASS = EDGES.slice(1).map((to, i) => ({ from: EDGES[i], to, foot: GROUND.top + GROUND.deep * Math.pow((to - 1) / GROUND.rows, GROUND.curve) }));
const BEFORE_TREE = 6;

const valley: Frame = (pen, { clock, wind }) => {
  'worklet';
  onBlack(pen);
  pen.layer('still');
  for (let i = 0; i < GRASS.length; i++) {
    const sway = 0.09 * Math.sin(clock * 1.7 - i * 0.55) + 0.05 * Math.sin(clock * 2.9 + i) - wind * 3;
    if (i === BEFORE_TREE) pen.layer('tree');
    pen.within(540, GRASS[i].foot, 1, 1, sway, () => pen.layer(`grass${i}`));
  }
  pen.layer('edges');
};

export const sarghShots = strip([
  ...overPages(0, still, ['camp'], stillPages(2)),
  ...overPages(1, still, ['tent'], stillPages(1)),
  ...overPages(2, still, ['city'], stillPages(2)),
  ...overPages(3, still, ['tent'], stillPages(3)),
  ...overPages(4, still, ['saddles'], stillPages(2)),
  ...overPages(5, valley, ['valley'], stillPages(2)),
  ...overPages(6, still, ['gate'], stillPages(2)),
  ...overPages(7, still, ['homeward'], stillPages(1)),
]);
