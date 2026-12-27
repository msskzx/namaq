import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const tabukShots = strip([
  ...overPages(0, still, ['road'], stillPages(1)),
  ...overPages(1, still, ['garden'], stillPages(1)),
  ...overPages(2, still, ['dates'], stillPages(1)),
  ...overPages(3, still, ['camp'], stillPages(1)),
  ...overPages(4, still, ['rope'], stillPages(1)),
  ...overPages(5, still, ['storm'], stillPages(1)),
  ...overPages(6, still, ['mountains'], stillPages(1)),
  ...overPages(7, still, ['burd'], stillPages(1)),
  ...overPages(8, still, ['sea'], stillPages(1)),
  ...overPages(9, still, ['harvest'], stillPages(2)),
  ...overPages(10, still, ['town'], stillPages(1)),
  ...overPages(11, still, ['uhud'], stillPages(1)),
  ...overPages(12, still, ['homes'], stillPages(2)),
]);
