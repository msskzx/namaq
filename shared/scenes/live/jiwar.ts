import { flame, lit } from './flame';
import type { Frame } from './pen';
import { overPages } from './shots';
import { onBlack, still, stillPages, strip } from './strip';

const LAMP = { x: 690, y: 1243, high: 62 };

const court: Frame = (pen, { clock, wind }) => {
  'worklet';
  onBlack(pen);
  pen.layer('still');
  flame(pen, LAMP.x, LAMP.y, LAMP.high, clock, wind);
  lit(pen, LAMP.x, LAMP.y - 24, 330, 0.62, clock);
};

export const jiwarShots = strip([
  ...overPages(0, still, ['lane'], stillPages(2)),
  ...overPages(1, still, ['road'], stillPages(2)),
  ...overPages(2, still, ['hearth'], stillPages(1)),
  ...overPages(3, still, ['makkah'], stillPages(2)),
  ...overPages(4, still, ['room'], stillPages(3)),
  ...overPages(5, court, ['court'], stillPages(2)),
  ...overPages(6, still, ['council'], stillPages(4)),
  ...overPages(7, still, ['knot'], stillPages(2)),
  ...overPages(8, still, ['sky'], stillPages(1)),
]);
