import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const castleShots = strip([
  ...overPages(0, still, ['far'], stillPages(2)),
  ...overPages(1, still, ['gate'], stillPages(2)),
  ...overPages(2, still, ['keys'], stillPages(2)),
  ...overPages(3, still, ['upper'], stillPages(1)),
  ...overPages(4, still, ['doors'], stillPages(1)),
  ...overPages(5, still, ['room'], stillPages(4)),
  ...overPages(6, still, ['stairs'], stillPages(1)),
  ...overPages(7, still, ['inside'], stillPages(1)),
  ...overPages(8, still, ['wall'], stillPages(1)),
  ...overPages(9, still, ['road'], stillPages(2)),
]);
