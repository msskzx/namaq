import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pageAyat, sharedOpenings, withConjunctions, withNext, withRoots } from '../../shared/quran/branches';
import { corpusWordsAt } from '../../shared/quran/quranText/ayahWords';
import { chapterFamilies } from '../../shared/quran/chapterFamilies';
import type { MushafPage } from '../../shared/quran/readerPage';
import { buildTreeGroups, phrasePieces } from '../../shared/quran/phraseTrees';
import { buildSubtrees } from '../../shared/quran/subtrees';

// see docs/plans/quran-shared-openings.md
const MUSHAF = join(__dirname, '../../shared/data/quran/mushaf');
const MORPHOLOGY = join(__dirname, '../../data/quran/quranic-corpus-morphology-0.4.txt');
const OUT = 'shared/data/quran/trees.json';

export function branchCorpus(read:import('../../shared/quran/branches').BranchAyah[]){
  const byKey = new Map(read.map(ayah => [ayah.key, ayah]));
  const continuations = withNext(new Map([
    ...sharedOpenings(read),
    ...chapterFamilies(read).map(family => [family.id, family.keys.map(key => byKey.get(key)!)] as const),
  ]), read);
  const continued = new Map(continuations.map(ayah => [ayah.key, ayah]));
  const ayat = read.map(ayah => continued.get(ayah.key) ?? ayah);
  const { trees, subtrees } = buildSubtrees(buildTreeGroups(ayat), ayat);
  return {ayat,trees,subtrees};
}

export function branchesOutputs(): Outputs {
  const outputs: Outputs = {};
  const mushaf: MushafPage[] = Array.from({ length: 604 }, (_, i) => JSON.parse(readFileSync(join(MUSHAF, `${i + 1}.json`), 'utf8')));
  const morphology = readFileSync(MORPHOLOGY, 'utf8');
  const read = withRoots(withConjunctions(pageAyat(mushaf), morphology, corpusWordsAt), morphology, corpusWordsAt);
  const started = performance.now();
  const {ayat,trees,subtrees}=branchCorpus(read);
  const stored = ayat.map(({ words: _words, next: _next, ...rest }) => rest);
  const titled = trees.map(tree => (tree.family ? tree : (({ text: _text, ...rest }) => rest)(tree)));
  const counted = subtrees.map(({ text, ...rest }) => ({ ...rest, length: text.split(' ').length }));
  const serialized = `${JSON.stringify({ ayat: stored, trees: titled, subtrees: counted })}\n`;
  outputs[OUT] = serialized;
  const entries = trees.flatMap(group => phrasePieces(group, ayat));
  console.log(`trees ${trees.length}, subtrees ${subtrees.length}, ayat ${ayat.length}, entries ${entries.length}, repeated occurrences ${trees.filter(group => group.occurrences.length > new Set(group.occurrences.map(o => o.key)).size).length}`);
  console.log(`phrase generation ${Math.round(performance.now() - started)} ms, artifact ${Buffer.byteLength(serialized)} bytes, largest piece ${Math.max(...entries.map(group => new Set(group.occurrences.map(o => o.key)).size))} ayat`);
  return outputs;
}

if (process.argv[1]?.endsWith('buildBranches.ts')) writeBuild('quran:branches', ['data/quran/quranic-corpus-morphology-0.4.txt', 'shared/data/quran/mushaf'], branchesOutputs);
