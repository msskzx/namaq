import data from '../../src/lib/quran/compare/pairs.json';
import passage from '../../src/lib/quran/compare/passagePairs.json';
import within from '../../src/lib/quran/compare/withinPairs.json';
import type { SimilarAyahPair } from '../../src/lib/quran/mutashabih/similar';
import { cardBuilder } from '../../src/lib/quran/compare/cardBuilder';
import { storyBuilder } from '../../src/lib/quran/compare/storyBuilder';
import { twinRules } from '../../src/lib/quran/compare/twinRules';
import { compareVerdicts } from '../../src/lib/quran/curation/comparePairs';
import { groupText } from '../../shared/quran/mutashabih/groupText';
import { canonicalGroups } from '../../shared/quran/mutashabih/identity';
import { categorizedGroups } from '../../shared/quran/mutashabih/categories';
import { branchRules } from '../../shared/quran/branchRules';
import { hiddenTreeIds, pieceInventory, reviewFilters } from '../../shared/quran/branchPieces';
import { cardReader, type StoredCards } from '../../shared/quran/cardCodec';
import { studyCorpus } from './studyCorpus';
import { type Outputs, writeBuild } from '../build/manifest';

// see docs/data-pipelines.md
const ENGINE_PAIRS = ['src/lib/quran/compare/pairs.json', 'src/lib/quran/compare/passagePairs.json', 'src/lib/quran/compare/withinPairs.json'];
const OWNER_REVIEW = ['src/lib/quran/curation/comparePairs.json', 'src/lib/quran/curation/compareLinks.json', 'shared/data/quran/compareViews.json', 'shared/data/quran/branchVerdicts.json'];

export function compareCardsOutputs(): Outputs {
  const { corpus, groups } = studyCorpus();
  const words = new Map(corpus.ayat.map(a => [a.key, a.words]));
  const comparisons = canonicalGroups(categorizedGroups(groupText(groups, words)));
  const inventory = pieceInventory(corpus, () => comparisons, branchRules({}).droppedBranch);
  const trees = inventory(reviewFilters({}), null, true);
  const twins = twinRules(trees);
  const rules = branchRules(twins);
  const pairs = [...data.pairs, ...passage.pairs, ...within.pairs] as SimilarAyahPair[];
  const { buildCompareCards, tanasubTrees } = cardBuilder(corpus, comparisons, pairs, hiddenTreeIds(trees, rules));
  const cards = buildCompareCards() as StoredCards;
  const { decodeCards } = cardReader(rules.droppedBranch);
  const { storyCards } = storyBuilder(corpus, cards, decodeCards, () => compareVerdicts);
  const stories = storyCards(cards);
  return {
    'shared/data/quran/compareCards.js': `export default JSON.parse(${JSON.stringify(JSON.stringify({ ...cards, stories }))});\n`,
    'shared/data/quran/tanasubTrees.json': `${JSON.stringify({ trees: tanasubTrees() }, null, 1)}\n`,
    'shared/data/quran/twinVerdicts.json': `${JSON.stringify({ twins: twins }, null, 1)}\n`,
  };
}

if (process.argv[1]?.endsWith('buildCompareCards.ts')) void writeBuild('quran:compare-cards', [
  ...ENGINE_PAIRS,
  ...OWNER_REVIEW,
  'data/quran/quranic-corpus-morphology-0.4.txt', 'shared/data/quran/surahs.json',
  'shared/quran/mutashabih/categories.json', 'shared/quran/mutashabih/evidence.json',
], compareCardsOutputs);
