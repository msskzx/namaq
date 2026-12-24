// see docs/plans/curated-passage-comparisons.md
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';import similar from '../../src/lib/quran/compare/similar.json';
import type { SimilarPair } from '../../src/lib/quran/similar';
import type { SimilarAyahPair } from '../../src/lib/quran/mutashabih/similar';
import { studyCorpus } from './studyCorpus';
import engine from '../../src/lib/quran/compare/pairs.json';
import {passagePairs} from './passagePairs';
const pairs=passagePairs(studyCorpus().corpus.ayat,engine.pairs as SimilarAyahPair[],similar.pairs as SimilarPair[]);
writeFileSync(join(__dirname, '../../src/lib/quran/compare/passagePairs.json'), `${JSON.stringify({ pairs })}\n`);
console.log('passage pairs', pairs.length);
