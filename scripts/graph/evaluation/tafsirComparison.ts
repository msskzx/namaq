import { deepStrictEqual as equal,ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import surahs from '../../../shared/data/quran/surahs.json';
import { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';
import { tafsirReader } from './tafsirReader';

export function compareTafsir(db:DatabaseSync){
  const read=tafsirReader(db);
  const data=sadiPassages();
  const byVerse=new Map<string,typeof data>();
  for(const row of data)for(let n=row.from;n<=row.to;n++){
    const key=row.surah+':'+n;
    byVerse.set(key,[...byVerse.get(key)??[],row]);
  }
  const seen=new Set<number>();
  let verses=0,shared=0;
  for(const {number:surah,numberOfAyat} of surahs){
    for(let ayah=1;ayah<=numberOfAyat;ayah++){
      const entries=read(surah,ayah);
      const key=surah+':'+ayah;
      ok(entries.length,key);
      verses++;
      if(entries.length>1)shared++;
      equal(entries,byVerse.get(key),key);
      for(const p of entries)seen.add(p.ordinal);
    }
    equal(read(surah,numberOfAyat+1),[]);
  }
  equal(seen.size,data.length);
  return {verses,shared,passages:seen.size};
}

if(process.argv[1]?.endsWith('/tafsirComparison.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{console.log({build,results:compareTafsir(db)});}finally{db.close();}
}
