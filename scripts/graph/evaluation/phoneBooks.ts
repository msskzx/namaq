import { deepStrictEqual as equal,ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { installBookDirectory, bookDirectory } from '../../../mobile/src/lib/bookDirectory';
import { fold } from '../../../shared/lexicon/entry';
import { mukhtarDirectory } from '../../../shared/lexicon/phoneMukhtar';
import { rahmanReading,umarReading } from '../../../shared/hadith/phoneScenes';
import { builtHadith } from '../../quran/rahmanScene';
import { buildUmarTexts } from '../../scenes/umarScene';
import { SCENE_HADITH_BY_ID } from '../../../shared/quran/scenes/rahman';
import { UMAR_TEXTS,type UmarTextKey } from '../../../shared/scenes/umar';
import { hadithDirectory } from '../../../shared/hadith/phoneDirectory';
import { appForty,buildForty } from '../../hadith/buildForty';
import { graphDictionary } from '../../../mobile/src/lib/graph/dictionaries';
import { graphHadith } from '../../../mobile/src/lib/graph/hadith';
import { searchSahih } from '../../../shared/sahih';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { nodeGraphDb } from './nodeGraphDb';

export async function comparePhoneBooks(db:DatabaseSync){
  await installBookDirectory(nodeGraphDb(db));
  const built=buildForty();
  equal(hadithDirectory().forty.books,built.books);
  equal(hadithDirectory().forty.entries,appForty(built).entries.filter(entry=>!entry.source));
  for(const [id,scene] of Object.entries(SCENE_HADITH_BY_ID))equal(rahmanReading(id),builtHadith(scene));
  const printed=buildUmarTexts();
  for(const key of Object.keys(UMAR_TEXTS) as UmarTextKey[]){
    const {book,n,text,isnad}=umarReading(key);
    equal({book,n,text,...isnad&&{isnad}},printed[key]);
  }
  const mukhtar=mukhtarDirectory();
  const reports=[];
  const dictionaries=[];
  for(const book of ['bukhari','muslim'] as const){
    const reader=graphHadith(nodeGraphDb(db),book);
    const {index,data,record}=sahihVolume(book);
    equal(bookDirectory().indexes[book],{...index,numbers:data.kitabs.flatMap(file=>file.hadith.map(h=>[h.n,...h.also??[]]))});
    const chapters=await reader.kitabs();
    equal(chapters.map(c=>c.kitab),index.kitabs);
    let numbers=0,routes=0,total=0;
    for(const [i,file] of data.kitabs.entries()){
      const chapter=await reader.kitab(file.n);
      ok(chapter);
      equal(chapter,chapters[i]);
      equal(chapter.said,file.said);
      equal(chapter.numbers,file.hadith.map(h=>[h.n,...h.also??[]]));
      for(const bab of new Set([0,file.said.length-1])){
        if(!file.said.length)continue;
        equal(await reader.section(file.n,bab),{said:file.said[bab],hadith:file.hadith.filter(h=>h.bab===bab)});
      }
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
    const reader=graphDictionary(nodeGraphDb(db),book);
    const {entries}=lexicon(book);
    equal(await reader.size(),entries.length);
    const headings=Map.groupBy(entries,e=>e.heading);
    for(const [heading,group] of headings)equal(await reader.exact(heading),heading?group:[]);
    const ids=new Map(entries.map(e=>[e.id,e]));
    let roots=0,pointers=0;
    for(const entry of entries){
      equal(await reader.at(entry.ordinal),entry);
      if(book==='mukhtar'){
        equal(mukhtar.entry(entry.ordinal),entry);
        equal(mukhtar.roots(entry.ordinal),entry.roots);
        equal(mukhtar.points(entry.ordinal),entry.targets.map(id=>ids.get(id)!.ordinal));
        if(entry.heading)equal(mukhtar.heading(entry.heading),headings.get(entry.heading)![0].ordinal);
        for(const root of entry.roots)equal(mukhtar.root(root),entry.ordinal);
      }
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
      for(const query of ['امت','الْأَمْتُ','ك ت ب','كتب','ءبد','   ','zzzzz']){
        const typed=fold(query.trim());
        const root=typed.replace(/\s/g,'');
        const groups=Map.groupBy(entries,entry=>{
          if(typed && entry.heading && fold(entry.heading)===root)return 0;
          const text=fold(entry.raw);
          return text.startsWith(typed)?1:text.includes(typed)?2:3;
        });
        const expected=([0,1,2] as const).flatMap(rank=>(groups.get(rank)??[]).map(entry=>entry.ordinal));
        equal(await reader.search(query),expected);
        equal(mukhtar.search(query),expected);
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
