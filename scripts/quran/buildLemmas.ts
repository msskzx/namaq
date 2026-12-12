import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lemmaFiles } from './lemmaFiles';

const MORPHOLOGY = join(__dirname, '../../data/quran/quranic-corpus-morphology-0.4.txt');
const OUT = 'src/app/quran/words/lemmas.json';
const PLACES = 'src/app/quran/words/places.json';
const APP = 'shared/data/quran/words.json';

export function lemmasOutputs(): Outputs {
  const outputs: Outputs = {};
  const { lemmas, places, words } = lemmaFiles(readFileSync(MORPHOLOGY, 'utf8'));
  outputs[OUT] = `${JSON.stringify(lemmas)}\n`;
  outputs[PLACES] = `${JSON.stringify(places)}\n`;
  outputs[APP] = `${JSON.stringify(words)}\n`;
  console.log(`lemmas ${lemmas.lemmas.length}, unlemmatized words ${lemmas.unlemmatized}`);
  for (const [a, b] of lemmas.opposites) console.log(`${a.label} ${a.count} / ${b.label} ${b.count}`);
  return outputs;
}

if (process.argv[1]?.endsWith('buildLemmas.ts')) writeBuild('quran:lemmas', ['data/quran/quranic-corpus-morphology-0.4.txt', 'scripts/quran/madinaSpelling.json', 'shared/data/quran/mushaf'], lemmasOutputs);
