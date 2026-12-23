import { type Outputs, writeBuild } from '../build/manifest';
import gharib from '../../shared/data/quran/gharib';
import { gharibMarks } from './gharibMarks';

export function gharibWordsOutputs(): Outputs {
  const outputs: Outputs = {};
  const { out, agreed, third, answered, open, count } = gharibMarks(gharib);
  outputs['shared/data/quran/gharibWords.json'] = `${JSON.stringify(out)}\n`;
  console.log(`gharib words: ${count} phrase entries, ${agreed} marked alike, ${third} settled by a third marker, ${answered} answered by the owner, ${open} open; ${Object.keys(out.words).length} explain a word, ${out.phrases.length} a phrase`);
  return outputs;
}

if (process.argv[1]?.endsWith('gharibWords.ts')) writeBuild('quran:gharib-words', ['scripts/quran/gharibWords', 'shared/data/quran/gharib.js'], gharibWordsOutputs);
