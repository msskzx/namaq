import {comparisonPools} from './comparisonPools';
import { readFileSync } from 'node:fs';
import { withConjunctions,withRoots } from '../../../shared/quran/branches';
import { corpusWordsAt,wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { buildMeanings } from '../../quran/buildGharib';
import { skeleton } from '../../quran/irabUkbari';
import { prophetPool,storeProphets } from '../../../shared/quiz/prophetPool';
import { meaningPool } from '../../../shared/quiz/meaningPool';
import type { bookPublication } from './bookPublication';
import type { Graph } from './records';

export function quranPools(graph:Graph,books:ReturnType<typeof bookPublication>){
  const verses=[...books.destinations.values()].flatMap(({payload})=>'address' in payload?[payload]:[])
    .sort((a,b)=>a.address.localeCompare(b.address,'en',{numeric:true}));
  if(!verses.length||verses.length!==graph.entities.filter(e=>e.kind==='AYAH').length)return;
  const words=verses.map(v=>({key:v.address,page:v.start.page,words:wordsOnly(v.text.split(' '))}));
  const morphology=readFileSync('data/quran/quranic-corpus-morphology-0.4.txt','utf8');
  const ayat=withRoots(withConjunctions(words,morphology,corpusWordsAt),morphology,corpusWordsAt);
  const byKey=new Map(ayat.map(a=>[a.key,a]));
  const mushaf=words.flatMap(({key,words})=>{
    const [surah,ayah]=key.split(':').map(Number);
    return words.map((text,at)=>({surah,ayah,text,at,skeleton:skeleton(text)}));
  });
  const {gharib}=buildMeanings(mushaf,ayat);
  return {gharib,...comparisonPools(ayat,morphology),meaning:meaningPool(gharib,byKey),prophetStory:storeProphets(prophetPool(byKey))};
}
