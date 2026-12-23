import { deepStrictEqual as equal,ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { graphDictionary } from '../../../mobile/src/lib/graph/dictionaries';
import { graphHadith } from '../../../mobile/src/lib/graph/hadith';
import { searchSahih } from '../../../shared/sahih';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { nodeGraphDb } from './nodeGraphDb';

export async function comparePhoneBooks(db:DatabaseSync,maqayis=db){
  const reports=[];
  const dictionaries=[];
  for(const book of ['bukhari','muslim'] as const){
    const reader=graphHadith(nodeGraphDb(db),book);
    const {index,data,record}=sahihVolume(book);
    equal(await reader.index(),index);
    const chapters=await reader.kitabs();
    equal(chapters.map(c=>c.kitab),index.kitabs);
    let numbers=0,routes=0,total=0;
    for(const [i,file] of data.kitabs.entries()){
      const chapter=await reader.kitab(file.n);
      ok(chapter);
      equal(chapter,chapters[i]);
      equal(chapter.said,file.said);
      equal(chapter.numbers,file.hadith.map(h=>[h.n,...h.also??[]]));
      const expected=file.hadith.map(hadith=>record({file,hadith}));
      equal(await reader.reports(file.n),expected);
      equal(await reader.reports(file.n,5,2),expected.slice(2,7));
      for(const item of expected){
        ok(item);
        total++;
        routes+=item.hadith.routes.length;
        for(const n of [item.hadith.n,...item.hadith.also??[]]){
          equal(await reader.report(n),item);
          numbers++;
        }
      }
    }
    for(const query of ['بريرة','هَدِيَّةٌ','إنما الأعمال','الصلاة','ماء الوضوء','الحرة تحت العبد','  ','لايوجدبهذااللفظ']){
      const {hadith,babs}=searchSahih([{index,text:data}],query);
      equal(await reader.headings(query),babs);
      equal(await reader.headings(query,5),babs.slice(0,5));
      equal((await reader.search(query)).map(row=>({...row})),hadith);
      equal((await reader.search(query,10,3)).map(row=>({...row})),hadith.slice(3,13));
    }
    reports.push({book,total,routes,numbers,chapters:chapters.length});
  }
  for(const book of ['maqayis','mukhtar'] as const){
    const reader=graphDictionary(nodeGraphDb(book==='maqayis'?maqayis:db),book);
    const {entries}=lexicon(book);
    equal(await reader.size(),entries.length);
    const headings=Map.groupBy(entries,e=>e.heading);
    for(const [heading,group] of headings)equal(await reader.exact(heading),heading?group:[]);
    const ids=new Map(entries.map(e=>[e.id,e]));
    let roots=0,pointers=0;
    for(const entry of entries){
      equal(await reader.at(entry.ordinal),entry);
      for(const root of entry.roots){
        equal(await reader.lookup(root),entry);
        roots++;
      }
      for(const id of entry.targets){
        ok(ids.has(id));
        equal(await reader.byId(id),ids.get(id));
        pointers++;
      }
    }
    equal(await reader.at(entries.length),undefined);
    if(book==='mukhtar'){
      const {mukhtarSearch}=await import('../../../shared/lexicon/mukhtar');
      for(const query of ['امت','الْأَمْتُ','ك ت ب','كتب','ءبد','   ','zzzzz']){
        const expected=mukhtarSearch(query);
        equal(await reader.search(query),expected);
        equal(await reader.search(query,10,5),expected.slice(5,15));
      }
    }
    dictionaries.push({book,entries:entries.length,roots,pointers});
  }
  return {reports,dictionaries};
}

if(process.argv[1]?.endsWith('/phoneBooks.ts')){
  const db=new DatabaseSync('.cache/graph/phone/namaq.db',{readOnly:true});
  void comparePhoneBooks(db).then(result=>console.log(JSON.stringify(result))).finally(()=>db.close());
}
