import { compareEntries } from './compareQuiz';
import { nasabFathers, nasabFillIds } from './nasabFill';
import { sahihKitabAsks } from './sahih';
import { whichSurahPool } from './whichSurah';
import { meaningAsks } from './meaning';
import { storedProphetAyat } from './prophetStory';
import { fatherKeys, nameIds, TARAJIM_KUNYA, virtueIds, TARAJIM_LAQAB } from './tarajim';
import { lexiconPools } from './lexiconPairs';
import { glossScan } from './lexiconMeaning';
import { singularScan } from './lexiconSingular';
import { reciteOpenings } from './reciteSnippet';
import { rootHeads } from './lexiconRoot';
import { chainAsks } from './hadith';
import { vowelScan } from './lexiconVowel';
import { pluralScan } from './lexiconPlural';
import { definitionScan } from './lexiconDefinition';
import type { QuizPools } from './poolData';

export const quizPools = (): QuizPools => ({
  nasabFill: nasabFillIds(),
  nasabFathers: nasabFathers(),
  fatherKeys: fatherKeys(),
  virtue: virtueIds(),
  sahihKitab: sahihKitabAsks(),
  compare: compareEntries(),
  recite: reciteOpenings(),
  hadithChain: chainAsks(),
  whichSurah: whichSurahPool(),
  meaning: meaningAsks(),
  prophetStory: storedProphetAyat(),
  kunya: nameIds(TARAJIM_KUNYA),
  laqab: nameIds(TARAJIM_LAQAB),
  lexicon: { ...lexiconPools(), gloss: glossScan(), ...singularScan(), roots: rootHeads(), vowel: vowelScan(), pluralOf: pluralScan(), definition: definitionScan() },
});
