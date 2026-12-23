import { readFileSync } from 'node:fs';
import { pageAyat, withConjunctions, withRoots } from '../../shared/quran/branches';
import { corpusWordsAt } from '../../shared/quran/quranText/ayahWords';
import { branchCorpus } from './buildBranches';
import { mushafPages } from './buildMushaf';
import { readGroups } from './readGroups';

export function studyCorpus() {
  const morphology = readFileSync('data/quran/quranic-corpus-morphology-0.4.txt', 'utf8');
  const ayat = withConjunctions(pageAyat(mushafPages()), morphology, corpusWordsAt);
  const corpus = branchCorpus(withRoots(ayat, morphology, corpusWordsAt));
  return { corpus, groups: readGroups(corpus.ayat, morphology) };
}
