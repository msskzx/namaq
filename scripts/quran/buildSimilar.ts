import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { findSimilar, readAyat } from '../../src/lib/quran/similar';

// see docs/data-pipelines.md
const MORPHOLOGY = 'data/quran/quranic-corpus-morphology-0.4.txt';
const OUT = join(__dirname, '../../src/lib/quran/compare/similar.json');

const readCorpus = () => readAyat(readFileSync(join(__dirname, '../..', MORPHOLOGY), 'utf8'));

if (process.argv[1]?.endsWith('buildSimilar.ts')) {
  const pairs = findSimilar(readCorpus());
  writeFileSync(OUT, `${JSON.stringify({ pairs })}\n`);
  console.log(`similar pairs ${pairs.length}`);
}
