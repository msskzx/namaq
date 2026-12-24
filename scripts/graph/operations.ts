import { existsSync,readFileSync } from 'node:fs';
import { tool } from '../build/artifacts';
import { digest,canonical } from './assembly/records';

export const diagnostics:Record<string,Record<string,string>> = {
  ingest:{
    '--pin':'scripts/inputs/pin.ts',
    '--shamela':'scripts/history/extractShamelaEntry.ts',
  },
  extract:{
    '--identity':'scripts/people/newIdentities.ts',
    '--people':'scripts/graph/extraction/runPeople.ts',
  },
  inspect:{
    'search':'scripts/history/searchShamela.ts',
    'sweep':'scripts/history/sweepStorePages.ts',
    'ledger':'scripts/data/catalogLedger.ts',
    'quotes':'scripts/data/quotedValueReport.ts',
    'story':'scripts/data/printStory.ts',
    'unsourced':'scripts/data/unsourced.ts',
    'witnesses':'scripts/hadith/witnessDiff.ts',
    'roots':'scripts/quran/missingRoots.ts',
  },
  validate:{
    'unsourced':'scripts/data/unsourced.ts',
    'model':'scripts/model/check.ts',
    'catalog':'scripts/data/validateCatalog.ts',
    'integrity':'scripts/data/check.ts',
    'adhkar':'scripts/adhkar/checkWitness.ts',
    'sahih':'scripts/hadith/checkSahihayn.ts',
  },
  review:{
    '--cards':'scripts/quran/buildCardReview.ts',
    '--proposals':'scripts/quran/mergeCardProposals.ts',
  },
  coverage:{
    '--model':'scripts/model/coverage.ts',
    '--lists':'scripts/graph/evaluation/compareLists.ts',
  },
  approve:{
    'cards':'scripts/quran/applyCardReview.ts',
    'compare':'scripts/quran/applyCompareReviewLog.ts',
    'story':'scripts/quran/applyStoryReviewLog.ts',
  },
};

export function diagnostic(command:string,name:string,args:string[]) {
  const files = diagnostics[command];
  if (!files||!Object.hasOwn(files,name)) throw Error('Unknown '+command+' operation '+name);
  if (command==='inspect' && ['witnesses','sweep','roots','unsourced'].includes(name) && args.length)
    throw Error('Use the default report output');
  tool(files[name],args,name==='--cards'||name==='roots');
}

export function editorialRevision(type:string) {
  const files:Record<string,string[]> = {
    story:['.story-review-log.jsonl','.story-review-log.offset','shared/quran/prophets/verdicts.json'],
    compare:['.review-log.jsonl','.review-log.offset','src/lib/quran/curation/comparePairs.json','src/lib/quran/curation/compareLinks.json',
      ...['pairs','passagePairs','withinPairs'].map(name=>'src/lib/quran/compare/'+name+'.json')],
    cards:['.card-review-log.jsonl','src/lib/quran/curation/cardReview.json','src/lib/quran/curation/cardProposals.json','shared/data/quran/branchVerdicts.json'],
  };
  if (!Object.hasOwn(files,type)) throw Error('Unknown review type');
  const inputs = type==='cards'?[...files.cards,...files.compare]:files[type];
  return digest(canonical(inputs.map(file=>[file,existsSync(file)?digest(readFileSync(file)):null])));
}
