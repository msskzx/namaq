import { quizPools } from '../../shared/quiz/pools';
import { feedLists } from '../../shared/feedLists';
import { type Outputs, writeBuild } from '../build/manifest';

export const quizPoolsOutputs = (): Outputs => ({
  'shared/quiz/pools.json': `${JSON.stringify(quizPools())}\n`,
  'shared/feedLists.json': `${JSON.stringify(feedLists())}\n`,
});

if (process.argv[1]?.endsWith('buildQuizPools.ts')) void writeBuild('model:quiz-pools', [
  'shared/data/hadith/bukhari.json',
  'shared/data/hadith/forty.json',
  'shared/data/hadith/muslim.json',
  'shared/data/lexicon/mukhtar.js',
  'shared/data/quran/branchVerdicts.json',
  'shared/data/quran/compareCards.js',
  'shared/data/quran/gharib.js',
  'shared/data/quran/mushaf',
  'shared/data/quran/mutashabih.json',
  'shared/data/quran/surahs.json',
  'shared/data/quran/tanasubTrees.json',
  'shared/data/quran/trees.json',
  'shared/data/quran/twinVerdicts.json',
  'shared/data/quran/words.json',
  'shared/data/tarajim/namesQuizSkip.json',
  'shared/data/tarajim/nasabSlips.json',
  'shared/data/tarajim/people.json',
  'shared/data/tarajim/virtueQuizSkip.json',
  'shared/peoplePairs.json',
  'shared/quran/mutashabih/categories.json',
  'shared/quran/mutashabih/evidence.json',
], quizPoolsOutputs);
