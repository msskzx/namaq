import { deepStrictEqual as equal,ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import surahs from '../../../shared/data/quran/surahs.json';
import data from '../../../shared/data/quran/tafsirSadi.json';
import { tafsirSadiOf } from '../../../shared/quran/tafsirSadiData';
import { tafsirReader } from './tafsirReader';

export function compareTafsir(db:DatabaseSync){
  const read=tafsirReader(db);
  const seen=new Set<number>();
  let verses=0,shared=0;
  for(const {number:surah,numberOfAyat} of surahs){
    for(let ayah=1;ayah<=numberOfAyat;ayah++){
      const entries=read(surah,ayah);
      const key=surah+':'+ayah;
      ok(entries.length,key);
      verses++;
      if(entries.length>1)shared++;
      for(const p of entries){
        if(seen.has(p.ordinal))continue;
        seen.add(p.ordinal);
        equal([p.surah,p.from,p.to,p.first,p.last,p.text],data.passages[p.ordinal],key);
        const {version,edition,publisher,editor}=p.source;
        equal({version,edition,publisher,editor},data.source);
      }
      const first=entries[0],last=entries[entries.length-1];
      equal({surah,from:first.from,to:last.to,pages:[first.first,last.last],text:entries.map(p=>p.text).join('\n')},tafsirSadiOf(key),key);
    }
    equal(read(surah,numberOfAyat+1),[]);
  }
  equal(seen.size,data.passages.length);
  return {verses,shared,passages:seen.size};
}

if(process.argv[1]?.endsWith('/tafsirComparison.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{console.log({build,results:compareTafsir(db)});}finally{db.close();}
}
