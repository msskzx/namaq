import { closeSync, mkdirSync, openSync, readFileSync, writeSync } from 'node:fs';
import { normalizeWord } from '../../../shared/quran/normalize';
import { researchGlossary } from '../extraction/glossary';
import { readingChecklist } from '../../../src/lib/glossary/registry';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { digest } from '../assembly/records';
import { inventory } from '../extraction/pages';

const words=(text:string)=>Array.from(text.matchAll(/[\p{L}\p{M}ـ]+/gu),m=>({
  word:normalizeWord(m[0]),start:m.index,end:m.index+m[0].length,
})).filter(t=>t.word);

export function scanner(entries=researchGlossary()) {
  const guides=entries.filter(e=>'shape' in e && e.shape!=='reserved').map(e=>readingChecklist(entries,e.id));
  const cues=guides.flatMap(g=> (['include','exclude'] as const).flatMap(kind=>g[kind].map(cue=>({
    predicate:g.target.id,kind,cue,terms:words(cue).map(w=>w.word),
  }))));
  const index=Object.groupBy(cues,c=>c.terms[0]);
  function scan(text:string) {
    const tokens=words(text);
    return tokens.flatMap(({word,start},i)=>{
      const keys=/^[وف]/.test(word)?[word,word.slice(1)]:[word];
      const found=keys.flatMap(key=>(index[key]??[]).flatMap(({terms,...cue})=>{
        if(!terms.every((t,j)=>!j||tokens[i+j]?.word===t)) return [];
        return [{...cue,start,end:tokens[i+terms.length-1].end}];
      }));
      return found.filter(hit=>!found.some(other=>other.predicate===hit.predicate && other.kind===hit.kind &&
        (other.end>hit.end || (other.end===hit.end && other.cue.length>hit.cue.length))));
    });
  }
  return {guides,scan};
}

export function* chapterReadings({kitabs,data}:ReturnType<typeof sahihVolume>){
  for(const file of data.kitabs){
    const chapters=kitabs.find(k=>k.n===file.n)?.babs;
    if(!chapters||chapters.length!==file.said.length)throw Error('unaligned chapter text '+file.n);
    for(const [bab,chapter] of chapters.entries()){
      const text=[chapter.title,file.said[bab]].filter(Boolean).join('\n');
      yield {kitab:file.n,bab,text,hash:digest(text)};
    }
  }
}

function discover() {
  const {guides,scan}=scanner();
  const dir='.cache/graph/discovery';
  mkdirSync(dir,{recursive:true});
  const fd=openSync(dir+'/candidates.jsonl','w');
  const sources:Record<string,{scanned:number;empty:number;hits:Record<string,number>}>= {};
  function visit(source:string,locator:object,hash:string,text:string,isnadEnd?:number) {
    const stats=sources[source]??={scanned:0,empty:0,hits:{}};
    if(!text.trim()){stats.empty++;return;}
    stats.scanned++;
    const hits=scan(text);
    const bodyCues=[...new Set(hits.filter(h=>h.kind==='include' && h.start>=(isnadEnd??0) && h.predicate!=='TOLD_IN' && h.predicate!=='NARRATED_FROM' && h.predicate!=='NARRATED').map(h=>h.predicate))];
    for(const p of new Set(hits.filter(h=>h.kind==='include').map(h=>h.predicate))) stats.hits[p]=(stats.hits[p]??0)+1;
    if(hits.length) writeSync(fd,JSON.stringify({source,locator,hash,isnadEnd,bodyCues,hits})+'\n');
  }
  try {
    writeSync(fd,JSON.stringify({guides})+'\n');
    for(const {key,hash} of inventory().pages) {
      const text=readFileSync(key,'utf8');
      if(digest(text)!==hash) throw Error('page changed '+key);
      visit(key.split('/').at(-3)!,{key},hash,text);
    }
    for(const book of ['bukhari','muslim'] as const) {
      const volume=sahihVolume(book);
      const {data,hash}=volume;
      for(const {kitab,bab,text,hash} of chapterReadings(volume))visit(book,{kitab,bab},hash,text);
      for(const file of data.kitabs) for(const report of file.hadith) {
        if(!report.routes.length) visit(book,{n:report.n},hash,'');
        report.routes.forEach((r,route)=>visit(book,{kitab:file.n,n:report.n,route},hash,r.text,r.isnadEnd));
      }
    }
  } finally {closeSync(fd);}
  console.log(JSON.stringify({sources,withoutPositiveCue:guides.filter(g=>!g.include.length).map(g=>g.target.id)},null,2));
}

if(process.argv[1]?.endsWith('/discover.ts')) discover();
