import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Outputs, writeBuild } from '../build/manifest';
import { readGroups } from './readGroups';
import source from '../../shared/quran/quranText/corpus';

export function mutashabihOutputs(): Outputs {
  const groups=readGroups(source.ayat,readFileSync(join(__dirname, '../../data/quran/quranic-corpus-morphology-0.4.txt'), 'utf8'));
  const stored = groups.map(({ text: _text, tree: { text: _treeText, ...tree }, ...group }) => ({ ...group, tree }));
  return { 'shared/data/quran/mutashabih.json': `${JSON.stringify(stored)}\n` };
}

if (process.argv[1]?.endsWith('buildMutashabih.ts')) writeBuild('quran:mutashabih', ['data/quran/quranic-corpus-morphology-0.4.txt', 'shared/data/quran/mushaf', 'shared/data/quran/trees.json', 'shared/quran/mutashabih/evidence.json'], mutashabihOutputs);
