import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BranchAyah, WordFeatures } from '../../shared/quran/branches';
import { buildGroups, KINDS, TAGS } from '../../src/lib/quran/mutashabih/engine';
import source from '../../shared/quran/quranText/corpus';

export function mutashabihOutputs(): Outputs {
  const outputs: Outputs = {};
  const features = new Map<string, WordFeatures[]>();
  const corpus = readFileSync(join(__dirname, '../../data/quran/quranic-corpus-morphology-0.4.txt'), 'utf8');
  for (const line of corpus.split('\n')) {
    const match = /^\((\d+):(\d+):(\d+):\d+\)\t[^\t]+\t[^\t]+\t(.+)/.exec(line);
    if (!match || !match[4].startsWith('STEM|')) continue;
    const [, surah, ayah, word, raw] = match;
    const parts = raw.trim().split('|');
    const agreement = parts.find(part => /^(?:[123])?[MF]?[SDP]$/.test(part));
    const value: WordFeatures = {
      gender: agreement?.match(/[MF]/)?.[0] ?? parts.find(part => /^(M|F)$/.test(part)),
      number: agreement?.match(/[SDP]$/)?.[0],
      case: parts.find(part => /^(NOM|ACC|GEN)$/.test(part)),
      pos: parts.find(part => part.startsWith('POS:'))?.slice(4),
    };
    const key = `${surah}:${ayah}`;
    const words = features.get(key) ?? [];
    words[Number(word) - 1] = value;
    features.set(key, words);
  }
  const ayat: BranchAyah[] = source.ayat.map(ayah => ({ ...ayah, features: features.get(ayah.key) }));
  const groups = buildGroups(ayat);
  const out = 'shared/data/quran/mutashabih.json';
  const stored = groups.map(({ text: _text, tree: { text: _treeText, ...tree }, ...group }) => ({ ...group, tree }));
  outputs[out] = `${JSON.stringify(stored)}\n`;
  for (const kind of Object.keys(KINDS)) console.log(kind, groups.filter(group => group.kind === kind).length);
  for (const tag of Object.keys(TAGS)) console.log(tag, groups.filter(group => group.tags.some(value => value === tag)).length);
  console.log('book citations', groups.reduce((count, group) => count + group.citations.length, 0));
  return outputs;
}

if (process.argv[1]?.endsWith('buildMutashabih.ts')) writeBuild('quran:mutashabih', ['data/quran/quranic-corpus-morphology-0.4.txt'], mutashabihOutputs);
