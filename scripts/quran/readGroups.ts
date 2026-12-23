import type { BranchAyah, WordFeatures } from '../../shared/quran/branches';
import { buildGroups } from '../../src/lib/quran/mutashabih/engine';
export function readGroups(source:BranchAyah[],corpus:string){
  const features = new Map<string, WordFeatures[]>();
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
  const ayat: BranchAyah[] = source.map(ayah => ({ ...ayah, features: features.get(ayah.key) }));
  const groups = buildGroups(ayat);
  return groups;
}
