import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Outputs, writeBuild } from '../build/manifest';
import { findSimilar, readAyat, wordKey } from '../../src/lib/quran/similar';

// see docs/data-pipelines.md
const MORPHOLOGY = 'data/quran/quranic-corpus-morphology-0.4.txt';
const OUT = join(__dirname, '../../src/app/quran/compare/similar.json');
const KEYS = 'shared/data/quran/wordKeys.json';

const readCorpus = () => readAyat(readFileSync(join(__dirname, '../..', MORPHOLOGY), 'utf8'));

export function wordKeysOutputs(): Outputs {
  const surahs: string[][] = [];
  for (const a of readCorpus()) (surahs[a.surah - 1] ??= [])[a.ayah - 1] = a.words.map((_, word) => wordKey(a, word) ?? '').join(' ');
  return { [KEYS]: `${JSON.stringify({ surahs })}\n` };
}

if (process.argv[1]?.endsWith('buildSimilar.ts')) {
  writeBuild('quran:similar', [MORPHOLOGY], wordKeysOutputs);
  const pairs = findSimilar(readCorpus());
  writeFileSync(OUT, `${JSON.stringify({ pairs })}\n`);
  console.log(`similar pairs ${pairs.length}`);
}
