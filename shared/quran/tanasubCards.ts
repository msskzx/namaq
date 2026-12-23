import type { PhraseOccurrence } from './phraseTrees';
import treeData from '../data/quran/tanasubTrees.json';
export * from './tanasubLinks';
const trees = (treeData as unknown as { trees: Record<string, [PhraseOccurrence, PhraseOccurrence]> }).trees;

export const tanasubTree = (key: number): [PhraseOccurrence, PhraseOccurrence] | undefined => trees[key];
