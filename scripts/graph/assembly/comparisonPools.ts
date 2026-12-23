import {branchCorpus} from '../../quran/buildBranches';
import {readGroups} from '../../quran/readGroups';
import {passagePairs} from '../../quran/passagePairs';
import type {BranchAyah} from '../../../shared/quran/branches';
import {groupText} from '../../../shared/quran/mutashabih/groupText';
import {canonicalGroups} from '../../../shared/quran/mutashabih/identity';
import {categorizedGroups} from '../../../shared/quran/mutashabih/categories';
import {branchRules} from '../../../shared/quran/branchRules';
import {pieceInventory,reviewFilters} from '../../../shared/quran/branchPieces';
import {cardReader,type StoredCards} from '../../../shared/quran/cardCodec';
import {comparePool} from '../../../shared/quiz/comparePool';
import {surahPool} from '../../../shared/quiz/surahPool';
import {QUIZ_CATEGORIES} from '../../../shared/quiz/scopeParams';
import {twinRules} from '../../../src/lib/quran/compare/twinRules';
import {cardBuilder} from '../../../src/lib/quran/compare/cardBuilder';
import {storyBuilder} from '../../../src/lib/quran/compare/storyBuilder';
import {compareVerdicts} from '../../../src/lib/quran/curation/comparePairs';
import {similarAyat,similarWithin} from '../../../src/lib/quran/mutashabih/similar';
import {findSimilar,readAyat} from '../../../src/lib/quran/similar';

export function comparisonPools(read:BranchAyah[],morphology:string){
  const corpus=branchCorpus(read);
  const words=new Map(read.map(r=>[r.key,r.words]));
  const groups=canonicalGroups(categorizedGroups(groupText(readGroups(corpus.ayat,morphology),words)));
  const inventory=pieceInventory(corpus,()=>groups,branchRules({}).droppedBranch);
  const twins=twinRules(inventory(reviewFilters({}),null,true));
  const {droppedBranch,matrixOnly}=branchRules(twins);
  const pieces=pieceInventory(corpus,()=>groups,droppedBranch)({categories:QUIZ_CATEGORIES},null);
  const whichSurah=surahPool(corpus.ayat,pieces.filter(p=>!matrixOnly(p)).map(p=>p.phrase));
  const pairs=similarAyat(corpus.ayat);
  const passages=passagePairs(corpus.ayat,pairs,findSimilar(readAyat(morphology)));
  const {buildCompareCards}=cardBuilder(corpus,groups,[...pairs,...passages,...similarWithin(corpus.ayat)]);
  const cards=buildCompareCards() as StoredCards;
  const {decodeCards,shownCards}=cardReader(droppedBranch);
  const {storyCards}=storyBuilder(corpus,cards,decodeCards,()=>compareVerdicts);
  const compare=comparePool({...cards,stories:storyCards()},key=>words.get(key),pieces,groups,shownCards);
  return {whichSurah,compare};
}
