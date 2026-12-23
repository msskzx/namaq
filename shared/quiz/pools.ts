import { scanLexicon } from './lexiconScan';
import mukhtar from '../data/lexicon/mukhtar';
import { compareEntries } from './compareQuiz';
import { nasabFathers, nasabFillIds } from './nasabFill';
import { sahihKitabAsks } from './sahih';
import { whichSurahPool } from './whichSurah';
import { meaningAsks } from './meaning';
import { storedProphetAyat } from './prophetStory';
import { fatherKeys, nameIds, TARAJIM_KUNYA, virtueIds, TARAJIM_LAQAB } from './tarajim';
import { reciteOpenings } from './reciteSnippet';
import { chainAsks } from './hadith';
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
  lexicon: scanLexicon(mukhtar.entries.map(entry => ({ heading: entry[0], raw: entry[4] }))),
});
