import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BranchAyah } from '../../shared/quran/branches';
import { similarAyat } from '../../src/lib/quran/mutashabih/similar';
import { studyCorpus } from './studyCorpus';

const pairs = similarAyat(studyCorpus().corpus.ayat as BranchAyah[]);
writeFileSync(join(__dirname, '../../src/lib/quran/compare/pairs.json'), `${JSON.stringify({ pairs })}\n`);
console.log('compare pairs', pairs.length);
