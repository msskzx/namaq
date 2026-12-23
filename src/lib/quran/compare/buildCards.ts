import data from './pairs.json';
import passage from './passagePairs.json';
import within from './withinPairs.json';
import type {SimilarAyahPair} from '../mutashabih/similar';
import treeData from '@shared/quran/quranText/corpus';
import { mutashabihGroups } from '@shared/quran/mutashabih/data';
import {cardBuilder} from './cardBuilder';
export const {tanasubTrees,buildCompareCards}=cardBuilder(treeData,mutashabihGroups(),[...data.pairs, ...passage.pairs, ...within.pairs] as SimilarAyahPair[]);
