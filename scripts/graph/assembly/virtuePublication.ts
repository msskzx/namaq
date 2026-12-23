import { reportLead,sayerName } from '../../../src/lib/model/reportLead';
import { TITLE_SPEAKER_AUTHOR,OTHER_WORKS } from '../../../shared/tarajim';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import type { Evidence } from '../../../src/lib/knowledge/evidence';
import { readFileSync } from 'node:fs';
import type { SahihHadith,SahihSlug } from '../../../shared/sahih';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { attributedReports } from '../../../src/lib/knowledge/domains/hadith';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { matchNotes,matchRoutes,routeQuote,SHARE_OPEN } from '../../../src/lib/model/sahihNotes';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import type { historyPublication } from './historyPublication';
import type { bookPublication } from './bookPublication';
import { canonical,digest } from './records';

type Decisions={sayings:Record<string,{book:SahihSlug;n:number}>;siyar:Record<string,string>;byNote:Record<string,string>};
const decisions:Decisions=JSON.parse(readFileSync('data/graph/decisions/virtueSahih.json','utf8'));
const plain=new Set(Object.keys(JSON.parse(readFileSync('data/graph/decisions/virtueNotPraise.json','utf8')).plain));

function locate(q:Evidence['citations'][number]){
  const {volume,page,witness:{slug:source}}=q;
  const body=loadStorePage('.',source,volume,page)?.body;
  const [key,start,end]=JSON.parse(q.anchor);
  if(!body||digest(body)!==q.pageHash||body.slice(Number(start),Number(end))!==q.raw)throw Error('changed passage '+q.id);
  return {volume,page,source,body,key,start:Number(start),end:Number(end),span:q.id};
}

export function virtuePublication(history:ReturnType<typeof historyPublication>,books:ReturnType<typeof bookPublication>,policy:Policy){
  if(history.target!==policy.target||books.target!==policy.target)throw Error('virtue target mismatch');
  const labels=loadIdentities();
  const routes=new Map<string,{hadith:SahihHadith;ref:string;hash:string}>();
  for(const {id,hash,payload:p} of books.destinations.values()){
    if(!('hadith' in p))continue;
    for(const n of [p.hadith.n,...p.hadith.also??[]])routes.set(keyOf(p.edition.slug,String(n)),{hadith:p.hadith,ref:id,hash});
  }
  const lookup=(book:SahihSlug,n:number,text:string)=>{
    const report=routes.get(keyOf(book,String(n)));
    return report&&matchRoutes(book,n,text,report.hadith.routes);
  };
  const held:{id:string;reason:string}[]=[];
  function hold(id:string,reason:string){
    held.push({id,reason});
    return [];
  }
  const candidates=history.reader.directory.flatMap(({id:person})=>history.reader.properties(person).flatMap(f=>{
    if(f.predicate!=='virtue'||typeof f.value!=='string')return [];
    const e=history.reader.source(f.ref).evidence;
    if(!e||e.subject.key!==person||e.assertion.predicate!=='virtue'||!('spans' in e.assertion.value))throw Error('invalid virtue '+f.ref);
    const key=e.unit.id+'#'+e.assertion.id;
    if(plain.has(key))return hold(f.ref,'not praise');
    const reports=attributedReports(e);
    const prophet=reports.some(({report,people})=>{
      const origin=report.origin;
      return 'mention' in origin&&people.some(p=>p.mention===origin.mention&&p.id===keyOf('PERSON','prophet-muhammad'));
    });
    const passages=e.assertion.value.spans?.map(span=>{
      const q=e.citations.find(c=>c.id===keyOf('span',e.unit.id,span));
      if(!q||q.layer!=='MAIN')throw Error('missing virtue passage '+f.ref);
      return locate(q);
    });
    if(!passages?.length)return hold(f.ref,'no passages');
    const chain=reports.length===1?e.citations.find(q=>q.unit===e.unit.id&&q.selector.id===reports[0].report.isnadSpan):undefined;
    const first=passages[0];
    const isnad=chain&&chain.layer==='MAIN'&&chain.volume===first.volume&&chain.witness.slug===first.source?
      reportLead('.',first.source,chain,first,locate(chain),first):undefined;
    const speakers=reports.flatMap(({report,people})=>{
      const origin=report.origin;
      if(report.voice==='REPORTED_ANONYMOUS')return [];
      if(!('mention' in origin))return report.voice==='AUTHOR'?[OTHER_WORKS[e.unit.work]?.author??TITLE_SPEAKER_AUTHOR]:[];
      const id=people.find(p=>p.mention===origin.mention)?.id;
      const label=id?labels.get(JSON.parse(id)[1])?.name:undefined;
      const raw=e.mentions.find(m=>m.id===origin.mention)?.exact;
      if(!raw)throw Error('missing speaker '+f.ref);
      return [label?label.replace(/[ً-ْٰـ]/g,''):sayerName(raw.replace(/[ً-ْٰـ]/g,''))];
    });
    const by=speakers.every(s=>s===TITLE_SPEAKER_AUTHOR)?[]:[...new Set(speakers)];
    const explicit=decisions.sayings[key];
    const told=reports.some(r=>r.report.isnadSpan);
    const notes=explicit||decisions.siyar[key]?[]:matchNotes(passages,f.value,'.',told?0:SHARE_OPEN,lookup);
    const found=notes.find(n=>n.open);
    const best=explicit?lookup(explicit.book,explicit.n,f.value):found?.open;
    const matches=best&&(best.share>=SHARE_OPEN||!explicit&&decisions.byNote[key]===best.book+' '+best.n)?
      [best,...found?.others??[]]:[];
    if(!matches.length&&(prophet||explicit||decisions.byNote[key]))return hold(f.ref,'requires selected Sahih');
    const sahih=matches.map(m=>{
      const {ref,hash,hadith}=routes.get(keyOf(m.book,String(m.n)))!;
      return {ref,hash,quote:routeQuote(m,hadith.routes[m.route])};
    });
    const id=keyOf('virtue',person,f.ref);
    const record={person,by,isnad,ref:f.ref,passages:passages.map(p=>p.span),sahih,attributed:e.assertion.status==='DISPUTED'};
    return {id,hash:digest(canonical({record,e})),...record};
  }));
  const result=selectRevisions(candidates,policy,r=>r);
  return {held,excluded:result.excluded,revisions:candidates.map(({id,hash})=>({record:id,revision:hash})),
    rows:result.selected.map(({record,review})=>({...record,reviewed:!!review}))};
}
