import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { searchSahih } from '../../../shared/sahih';
import { sahihReader } from './sahihReader';

export function compareSahih(db:DatabaseSync){
  return (['bukhari','muslim'] as const).map(book=>{
    const reader=sahihReader(db,book);
    const {index,data:text}=sahihVolume(book);
    let reports=0,routes=0,numbers=0,chapters=0;
    for(const [i,file] of text.kitabs.entries()){
      const kit=reader.kitab(file.n);
      ok(kit);
      const kitab=index.kitabs[i];
      if(book==='bukhari'&&file.hadith.some(h=>h.n===5097)){
        const corrected=reader.report(5097)!.hadith;
        const [route]=corrected.routes;
        equal(route.pages,[8,9]);
        equal(route.shamela,7595);
        equal(kitab.babs[corrected.bab].title,'بَابُ الْحُرَّةِ تَحْتَ الْعَبْدِ');
        equal(kitab.babs[corrected.bab-1].to,5096);
        equal(kitab.babs[corrected.bab].from,5097);
        equal(kitab.babs[corrected.bab].to,5097);
        equal(file.said[corrected.bab],'');
      }
      equal(kit.kitab,kitab);
      equal(kit.said,file.said);
      equal(kit.numbers,file.hadith.map(h=>[h.n,...h.also??[]]));
      chapters+=file.said.length;
      for(const hadith of file.hadith){
        reports++;
        routes+=hadith.routes.length;
        for(const n of [hadith.n,...hadith.also??[]]){
          numbers++;
          const hit=reader.report(n);
          equal(hit?.kitab,file.n);
          equal(hit?.hadith,hadith);
        }
      }
    }
    const queries=['بريرة','هَدِيَّةٌ','إنما الأعمال','الصلاة','ماء الوضوء','الحرة تحت العبد','  ','لايوجدبهذااللفظ'];
    for(const query of queries){
      const {hadith:expected,babs}=searchSahih([{index,text}],query);
      equal(reader.headings(query),babs);
      equal(reader.headings(query,5),babs.slice(0,5));
      equal(reader.search(query),expected);
      equal(reader.search(query,10,3),expected.slice(3,13));
    }
    return {book,reports,routes,numbers,chapters,queries:queries.length};
  });
}

if(process.argv[1]?.endsWith('/sahihComparison.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{console.log({build,results:compareSahih(db)});}finally{db.close();}
}
