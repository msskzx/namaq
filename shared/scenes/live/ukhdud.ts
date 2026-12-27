import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const ukhdudShots = strip([
  ...overPages(0, still, ['hall'], stillPages(2)),
  ...overPages(1, still, ['path'], stillPages(3)),
  ...overPages(2, still, ['street'], stillPages(3)),
  ...overPages(3, still, ['house'], stillPages(3)),
  ...overPages(4, still, ['throne'], stillPages(3)),
  ...overPages(5, still, ['cell'], stillPages(3)),
  ...overPages(6, still, ['peak'], stillPages(3)),
  ...overPages(7, still, ['boat'], stillPages(3)),
  ...overPages(8, still, ['plain'], stillPages(4)),
  ...overPages(9, still, ['city'], stillPages(2)),
  ...overPages(10, still, ['ditch'], stillPages(1)),
  ...overPages(11, still, ['mouth'], stillPages(1)),
  ...overPages(12, still, ['blazing'], stillPages(1)),
  ...overPages(13, still, ['glow'], stillPages(1)),
]);
