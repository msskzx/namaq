import {comparisonPools,prepareQuran} from './comparisonPools';
import { readFileSync } from 'node:fs';
import { wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { buildMeanings } from '../../quran/buildGharib';
import { skeleton } from '../../quran/irabUkbari';
import { prophetPool,storeProphets } from '../../../shared/quiz/prophetPool';
import { meaningPool } from '../../../shared/quiz/meaningPool';
import { gharibMarks } from '../../quran/gharibMarks';
import type { bookPublication } from './bookPublication';
import type { Graph } from './records';

export function quranPools(graph:Graph,books:ReturnType<typeof bookPublication>){
  const verses=[...books.destinations.values()].flatMap(({payload})=>'address' in payload?[payload]:[])
    .sort((a,b)=>a.address.localeCompare(b.address,'en',{numeric:true}));
  if(!verses.length||verses.length!==graph.entities.filter(e=>e.kind==='AYAH').length)return;
  const words=verses.map(v=>({key:v.address,page:v.start.page,words:wordsOnly(v.text.split(' '))}));
  const morphology=readFileSync('data/quran/quranic-corpus-morphology-0.4.txt','utf8');
  const study=prepareQuran(words,morphology);
  const ayat=study.read;
  const byKey=new Map(ayat.map(a=>[a.key,a]));
  const mushaf=words.flatMap(({key,words})=>{
    const [surah,ayah]=key.split(':').map(Number);
    return words.map((text,at)=>({surah,ayah,text,at,skeleton:skeleton(text)}));
  });
  const {gharib}=buildMeanings(mushaf,ayat);
  return {study,gharib,questions:{...comparisonPools(study),meaning:meaningPool(gharib,gharibMarks(gharib).out,byKey),prophetStory:storeProphets(prophetPool(byKey))}};
}
