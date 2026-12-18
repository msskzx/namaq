import { buildCompareCards, tanasubTrees } from '../../src/lib/quran/compare/buildCards';
import { storyCards } from '../../src/lib/quran/compare/pairCards';
import { buildTwinVerdicts } from '../../src/lib/quran/compare/twins';
import type { StoredCards } from '../../shared/quran/compareCards';
import { type Outputs, writeBuild } from '../build/manifest';

// see docs/data-pipelines.md
const ENGINE_PAIRS = ['src/lib/quran/compare/pairs.json', 'src/lib/quran/compare/passagePairs.json', 'src/lib/quran/compare/withinPairs.json'];
const OWNER_REVIEW = ['src/lib/quran/curation/comparePairs.json', 'src/lib/quran/curation/compareLinks.json', 'shared/data/quran/compareViews.json', 'shared/data/quran/branchVerdicts.json'];

export function compareCardsOutputs(): Outputs {
  const cards = buildCompareCards() as StoredCards;
  const stories = storyCards(cards);
  return {
    'shared/data/quran/compareCards.js': `export default JSON.parse(${JSON.stringify(JSON.stringify({ ...cards, stories }))});\n`,
    'shared/data/quran/tanasubTrees.json': `${JSON.stringify({ trees: tanasubTrees() }, null, 1)}\n`,
    'shared/data/quran/twinVerdicts.json': `${JSON.stringify({ twins: buildTwinVerdicts() }, null, 1)}\n`,
  };
}

if (process.argv[1]?.endsWith('buildCompareCards.ts')) void writeBuild('quran:compare-cards', [
  ...ENGINE_PAIRS,
  ...OWNER_REVIEW,
  'shared/data/quran/mushaf', 'shared/data/quran/mutashabih.json', 'shared/data/quran/surahs.json', 'shared/data/quran/trees.json',
  'shared/quran/mutashabih/categories.json', 'shared/quran/mutashabih/evidence.json',
], compareCardsOutputs);
