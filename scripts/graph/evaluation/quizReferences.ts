import { deepStrictEqual as equal,ok } from 'node:assert';
import type { DatabaseSync } from 'node:sqlite';
import gharib from '../../../shared/data/quran/gharib';
import { unstore } from '../../../shared/quiz/lexiconPairs';
import type { QuizPools } from '../../../shared/quiz/poolData';
import { dictionaryReader } from './dictionaryReader';
import { quranReader } from './quranReader';

export function quizReferences(db:DatabaseSync,pools:QuizPools){
  const reader=quranReader(db);
  const addresses=new Set(reader.addresses());
  const check=(key:string)=>ok(addresses.has(key),key);
  for(const [,,,shown,asked] of pools.compare){check(shown);check(asked);}
  for(const row of pools.prophetStory)row.keys.forEach(check);
  pools.whichSurah.asked.forEach(check);
  for(const [key,rows] of Object.entries(pools.whichSurah.alike)){
    check(key);
    for(const [other] of rows)check(other);
  }
  const asked=new Set(pools.meaning);
  const questions=gharib.questions.filter(row=>asked.has(row[0]));
  equal(new Set(questions.map(row=>row[0])),asked);
  for(const row of questions)for(const i of row){
    const [surah,,,,places]=gharib.entries[i];
    for(const [ayah] of places)check(surah+':'+ayah);
  }
  const dictionary=dictionaryReader(db,'mukhtar');
  const {oppositeAsked,roots,...pairs}=pools.lexicon;
  for(const at of oppositeAsked)ok(pairs.opposite[at]);
  for(const [at] of roots)ok(dictionary.at(at));
  const spans=Object.values(pairs).flat();
  for(const pair of spans){
    const entry=dictionary.at(pair.at);
    ok(entry);
    const original=unstore(pair);
    for(const field of ['word','other','said','quote','by'] as const){
      const span=pair[field];
      if(span)equal(entry.raw.slice(...span),original[field]);
    }
  }
  return {compare:pools.compare.length,prophetStory:pools.prophetStory.length,whichSurah:pools.whichSurah.asked.length,
    meaning:asked.size,mukhtar:spans.length,roots:roots.length};
}
