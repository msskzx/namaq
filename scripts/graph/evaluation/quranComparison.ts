import { mushafPages as printedPages } from '../../quran/buildMushaf';
import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import { wordLemmas } from '../../../src/lib/quran/lemmas';
import { readAyat } from '../../../src/lib/quran/similar';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ayahWords,mushafPages } from '../../../shared/quran/readerPage';
import { RIWAYAT } from '../../../shared/quran/qiraat';
import { ayatOf,ayahFile,ayahAudioUrl,RECITERS } from '../../../shared/quran/recitation';
import surahs from '../../../shared/data/quran/surahs.json';
import { corpusWordsAt,pageWordsAt,wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { quranReader } from './quranReader';

export function compareQuran(db:DatabaseSync){
  const reader=quranReader(db);
  const pages=printedPages();
  const variants=Object.fromEntries([...ayahIndex().values()].map(v=>[v.address,v.variants]));
  const morphology=readFileSync('data/quran/quranic-corpus-morphology-0.4.txt','utf8');
  const lemmas=wordLemmas(morphology).ayat;
  const locations=readAyat(morphology);
  const starts=mushafPages(pages);
  for(const [i,page] of pages.entries())equal(reader.page(i+1),page,'page '+(i+1));
  equal(reader.page(pages.length+1),undefined);
  const counts=new Map(surahs.map(s=>[s.number,s.numberOfAyat]));
  const last=surahs.at(-1)!;
  const queue=ayatOf({from:'1:1',to:last.number+':'+last.numberOfAyat},counts);
  const addresses=reader.addresses();
  equal(addresses,queue);
  equal(addresses,[...starts.keys()]);
  const files=new Set<string>();
  let words=0,forms=0,positions=0,shifted=0;
  let corpusWords=0,splits=0;
  for(const [index,address] of addresses.entries()){
    const page=starts.get(address)!;
    equal(reader.pageOf(address),page,address);
    const printed=ayahWords(address,pages[page-1],surahs.findLast(s=>s.page!=null&&s.page<page)?.number);
    const tokens=wordsOnly(printed);
    const verse=reader.ayah(address);
    ok(verse,address);
    equal(verse.text,tokens.join(' '),address);
    equal(verse.variants,variants[address]??[],address);
    const [surah,n]=address.split(':').map(Number);
    const slots=lemmas[surah-1][n-1].split(' ');
    equal(slots.length,locations[index].words.length,address);
    const mapped=tokens.flatMap((_,at)=>corpusWordsAt(address,at));
    equal(mapped,slots.map((_,at)=>at),address);
    const covered=mapped.flatMap(at=>pageWordsAt(address,at));
    equal([...new Set(covered)],tokens.map((_,at)=>at),address);
    corpusWords+=slots.length;
    if(tokens.length!==slots.length)splits++;
    words+=tokens.length;
    const reports=reader.readings(address);
    let next=0;
    for(const [i,variant] of (variants[address]??[]).entries()){
      positions++;
      for(const [j,form] of variant.readings.entries()){
        const hit=reports[next++];
        ok(hit,address);
        equal([hit.variant,hit.form,hit.text,hit.at,hit.rawis],[i,j,form.text,variant.at,form.rawis.map(id=>RIWAYAT[id-1])],address);
        const [from,to]=variant.at;
        const [start,end]=hit.locus;
        equal(tokens.slice(start,end+1),printed.slice(from,to+1).filter(t=>t!=='۞'),address);
        if(from!==start)shifted++;
        forms++;
      }
    }
    equal(next,reports.length,address);
    const file=ayahFile(verse.address);
    equal(file,ayahFile(queue[index]));
    files.add(file);
    for(const reciter of RECITERS)equal(ayahAudioUrl(reciter,verse.address),ayahAudioUrl(reciter,queue[index]));
  }
  equal(files.size,queue.length);
  return {pages:pages.length,verses:addresses.length,words,corpusWords,splits,positions,forms,shifted,files:files.size,reciters:RECITERS.length};
}

if(process.argv[1]?.endsWith('/quranComparison.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{console.log({build,results:compareQuran(db)});}finally{db.close();}
}
