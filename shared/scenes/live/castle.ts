import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const castleShots = strip([
  ...overPages(0, still, ['afar'], stillPages(1)),
  ...overPages(1, still, ['beneath'], stillPages(1)),
  ...overPages(2, still, ['waiting'], stillPages(1)),
  ...overPages(3, still, ['keeper'], stillPages(1)),
  ...overPages(4, still, ['hiding'], stillPages(1)),
  ...overPages(5, still, ['keys'], stillPages(1)),
  ...overPages(6, still, ['upper'], stillPages(1)),
  ...overPages(7, still, ['doors'], stillPages(1)),
  ...overPages(8, still, ['room'], stillPages(1)),
  ...overPages(9, still, ['dark'], stillPages(1)),
  ...overPages(10, still, ['corridor'], stillPages(1)),
  ...overPages(11, still, ['ajar'], stillPages(1)),
  ...overPages(12, still, ['stairs'], stillPages(1)),
  ...overPages(13, still, ['inside'], stillPages(1)),
  ...overPages(14, still, ['wall'], stillPages(1)),
  ...overPages(15, still, ['road'], stillPages(2)),
]);
