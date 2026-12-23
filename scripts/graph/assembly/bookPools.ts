import { scanLexicon } from '../../../shared/quiz/lexiconScan';
import type { referencePublication } from './referencePublication';
import { wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { openingLengths } from '../../../shared/quiz/openingLengths';
import { chapterAsks } from '../../../shared/quiz/chapterAsks';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { bookPublication } from './bookPublication';
import type { Graph } from './records';

export function bookPools(graph:Graph,books:ReturnType<typeof bookPublication>){
  const verses=[...books.destinations.values()].flatMap(({payload})=>'address' in payload?[payload]:[])
    .sort((a,b)=>a.address.localeCompare(b.address,'en',{numeric:true}));
  const complete=verses.length===graph.entities.filter(e=>e.kind==='AYAH').length;
  const recite=complete?openingLengths(verses.map(v=>({words:wordsOnly(v.text.split(' '))}))):[];
  const chapters=Map.groupBy(graph.chapters??[],r=>r.book);
  const sahihKitab=chapterAsks([...chapters].flatMap(([slug,rows])=>{
    if(!rows.every(r=>r.numbers.every(([n])=>books.destinations.has(keyOf('HADITH',slug,String(n))))))return [];
    return [{slug,kitabs:rows.map(r=>r.kitab)}];
  }));
  return {recite,sahihKitab};
}

export function dictionaryPools(graph:Graph,references:ReturnType<typeof referencePublication>){
  const rows=[...references.destinations.values()].flatMap(({payload})=>
    'roots' in payload&&payload.book==='mukhtar'?[payload]:[]).sort((a,b)=>a.ordinal-b.ordinal);
  const expected=graph.witnesses?.filter(({payload})=>'roots' in payload&&payload.book==='mukhtar').length;
  if(!rows.length||rows.length!==expected||rows.some((row,i)=>row.ordinal!==i))return;
  return scanLexicon(rows);
}
