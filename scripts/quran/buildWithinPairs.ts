import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BranchAyah } from '../../shared/quran/branches';
import { similarWithin } from '../../src/lib/quran/mutashabih/similar';
import { studyCorpus } from './studyCorpus';

const pairs = similarWithin(studyCorpus().corpus.ayat as BranchAyah[]);
writeFileSync(join(__dirname, '../../src/lib/quran/compare/withinPairs.json'), `${JSON.stringify({ pairs })}\n`);
console.log('within-surah pairs', pairs.length);
