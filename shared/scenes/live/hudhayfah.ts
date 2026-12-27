import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const hudhayfahShots = strip([
  ...overPages(0, still, ['lamp'], stillPages(2)),
  ...overPages(1, still, ['camp'], stillPages(1)),
  ...overPages(2, still, ['trench'], stillPages(3)),
  ...overPages(3, still, ['ropes'], stillPages(2)),
  ...overPages(4, still, ['valley'], stillPages(1)),
  ...overPages(5, still, ['fire'], stillPages(1)),
  ...overPages(6, still, ['bow'], stillPages(2)),
  ...overPages(7, still, ['tents'], stillPages(1)),
  ...overPages(8, still, ['shelter'], stillPages(1)),
  ...overPages(9, still, ['dawn'], stillPages(1)),
]);
