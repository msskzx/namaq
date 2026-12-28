import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const castleShots = strip([
  ...overPages(0, still, ['far'], stillPages(2)),
  ...overPages(1, still, ['gate'], stillPages(2)),
  ...overPages(2, still, ['hiding'], stillPages(1)),
  ...overPages(3, still, ['keys'], stillPages(1)),
  ...overPages(4, still, ['upper'], stillPages(1)),
  ...overPages(5, still, ['doors'], stillPages(1)),
  ...overPages(6, still, ['room'], stillPages(1)),
  ...overPages(7, still, ['dark'], stillPages(1)),
  ...overPages(8, still, ['corridor'], stillPages(1)),
  ...overPages(9, still, ['ajar'], stillPages(1)),
  ...overPages(10, still, ['stairs'], stillPages(1)),
  ...overPages(11, still, ['inside'], stillPages(1)),
  ...overPages(12, still, ['caller'], stillPages(1)),
  ...overPages(13, still, ['road'], stillPages(2)),
]);
