import { overPages } from './shots';
import { still, stillPages, strip } from './strip';

export const qaradShots = strip([
  ...overPages(0, still, ['pasture'], stillPages(3)),
  ...overPages(1, still, ['empty'], stillPages(2)),
  ...overPages(2, still, ['hill'], stillPages(1)),
  ...overPages(3, still, ['tree'], stillPages(3)),
  ...overPages(4, still, ['gorge'], stillPages(2)),
  ...overPages(5, still, ['cairns'], stillPages(2)),
  ...overPages(6, still, ['horn'], stillPages(4)),
  ...overPages(7, still, ['grove'], stillPages(3)),
  ...overPages(8, still, ['spear'], stillPages(3)),
  ...overPages(9, still, ['water'], stillPages(3)),
  ...overPages(10, still, ['pass'], stillPages(3)),
  ...overPages(11, still, ['skins'], stillPages(1)),
  ...overPages(12, still, ['night'], stillPages(5)),
  ...overPages(13, still, ['morning'], stillPages(2)),
]);
