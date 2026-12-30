import { graphFact } from '../../../shared/graphGlossary';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
import reviewed from '../../../data/graph/decisions/people-work.json';
import { extendLineage,nameKey } from '../resolution/identity';
import { normalizeWord } from '../../../shared/quran/normalize';
import { fingerprint,guideRevision,siyarBatch } from './entry';
import { existsSync,mkdirSync,readFileSync,readdirSync,renameSync,writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { pageAnchors,sourcesRoot } from '../../../src/lib/history/sourceStore';
import { canonical,digest,type Graph } from '../assembly/records';
import { scanner } from '../discovery/discover';

export const work='siyar-alam-al-nubala-risalah';
const root=sourcesRoot+'/'+work;
const cache='.cache/graph/discovery/people';
const hash=(input:unknown)=>digest(canonical(input));
const decision=z.object({
  anchor:z.string().regex(/^[1-9]\d*\/[1-9]\d*-p[1-9]\d*$/),
  paragraphHash:z.string().regex(/^[a-f0-9]{64}$/),
  occurrence:z.number().int().positive().optional(),
  exact:z.string().trim().min(2),
  basis:z.string().min(1),
  laqab:z.string().trim().min(2).optional(),
  kunya:z.object({name:z.string().min(2),support:z.string().trim().min(1)}).strict().optional(),
  legacyClaim:z.string().optional(),
  nextHash:z.string().regex(/^[a-f0-9]{64}$/).optional(),
}).strict();
const readings=z.array(z.union([
  decision.extend({status:z.literal('proposed'),person:z.string().regex(/^[a-z0-9-]+$/)}),
  decision.extend({status:z.literal('accepted'),person:z.string().regex(/^[a-z0-9-]+$/),
    lineage:z.tuple([z.string(),z.string(),z.string()]),resolution:z.literal('unique-uncontested')}),
  decision.extend({status:z.literal('accepted'),person:z.string().regex(/^[a-z0-9-]+$/),
    name:z.string().min(1),reportedVariant:z.string().min(2).optional(),resolution:z.literal('name')}),
  decision.extend({status:z.literal('accepted'),person:z.string().regex(/^[a-z0-9-]+$/),
    name:z.string().min(1),resolution:z.literal('context'),context:z.string().min(2),reportedVariant:z.string().min(2).optional(),variant:z.string().min(2).optional()}),
  decision.extend({status:z.literal('held')}),
]));
type Reading=z.infer<typeof readings>[number];
export type PersonMention=Extract<Reading,{person:string}>&{
  id:string;source:string;sourceHash:string;quote:string;continuation?:string;personalName?:string;alternateName?:string;start:number;end:number;rules:string;
};

export function peopleReader() {
  const glossary=readingDefinitions().filter(d=>d.domain==='people');
  if(!glossary.some(d=>d.id==='PERSON'&&d.kind==='entity'&&d.status==='active'))throw Error('inactive person definition');
  const {scan}=scanner(glossary);
  const rules=hash([work,fingerprint(glossary),...['scripts/graph/extraction/people.ts','scripts/graph/resolution/identity.ts','scripts/graph/discovery/discover.ts',
    'shared/quran/normalize.ts','src/lib/history/sourceStore.ts','src/lib/glossary/registry.ts'].map(path=>digest(readFileSync(path)))]);
  function paragraph(quote:string) {
    const hits=scan(quote);
    const heading=/^[٠-٩0-9]+\s*[-–]/u.test(quote);
    return heading||hits.some(h=>h.kind==='include')?{heading,hits}:undefined;
  }
  return {rules,paragraph};
}

type Reader=ReturnType<typeof peopleReader>;
type Page={key:string;sourceHash:string;rules:string;paragraphs:number;candidates:{
  anchor:string;paragraphHash:string;heading:boolean;hits:ReturnType<ReturnType<typeof scanner>['scan']>;
}[]};
type Mode='fresh'|'incremental'|'replay';

export function readPage(key:string,body:string,reader:Reader,mode:Mode,previous?:Page):Page {
  const sourceHash=digest(body);
  if(mode!=='fresh'&&previous?.key===key&&previous.rules===reader.rules&&previous.sourceHash===sourceHash)return previous;
  if(mode==='replay')throw Error('missing or stale people scan '+key);
  const [v,n]=key.split('/');
  const paragraphs=pageAnchors(Number(v),n,body);
  const candidates=[...paragraphs].flatMap(([anchor,quote])=>{
    const candidate=reader.paragraph(quote);
    return candidate?[{anchor,paragraphHash:digest(quote),...candidate}]:[];
  });
  return {key,sourceHash,rules:reader.rules,paragraphs:paragraphs.size,candidates};
}

function source(key:string) {
  const [v,page]=key.split('/');
  return readFileSync(root+'/v'+v+'/'+page+'.md','utf8');
}

export function scanPeople(mode:Mode) {
  mkdirSync(cache,{recursive:true});
  const pointer=cache+'/current';
  let prior:Page[]=[];
  if(mode!=='fresh'&&existsSync(pointer)){
    const id=readFileSync(pointer,'utf8');
    if(!/^[a-f0-9]{64}$/.test(id))throw Error('invalid people snapshot');
    const raw=readFileSync(cache+'/'+id+'.json','utf8');
    if(digest(raw)!==id)throw Error('changed people snapshot');
    prior=JSON.parse(raw);
  }
  const previous=new Map(prior.map(p=>[p.key,p]));
  const reader=peopleReader();
  let scanned=0;
  const pages=readdirSync(root).filter(v=>/^v\d+$/.test(v)).sort().flatMap(v=>
    readdirSync(root+'/'+v).filter(f=>/^\d+\.md$/.test(f)).sort().map(file=>{
      const key=v.slice(1)+'/'+file.slice(0,-3);
      const old=previous.get(key);
      const page=readPage(key,source(key),reader,mode,old);
      if(page!==old)scanned++;
      return page;
    }));
  if(!pages.length||mode==='replay'&&pages.length!==prior.length)throw Error('changed people page inventory');
  const raw=JSON.stringify(pages),id=digest(raw);
  if(mode!=='replay'){
    const temp=pointer+'.'+randomUUID();
    writeFileSync(temp,raw);
    renameSync(temp,cache+'/'+id+'.json');
    writeFileSync(temp,id);
    renameSync(temp,pointer);
  }
  return {id,scanned,pages};
}

export function* candidatePassages(pages:Page[]){
  for(const page of pages){
    const [v,n]=page.key.split('/');
    const body=source(page.key);
    if(digest(body)!==page.sourceHash)throw Error('changed discovery page '+page.key);
    const paragraphs=pageAnchors(Number(v),n,body);
    for(const candidate of page.candidates){
      const quote=paragraphs.get(candidate.anchor);
      if(!quote||digest(quote)!==candidate.paragraphHash)throw Error('changed candidate '+candidate.anchor);
      const continuation=candidate.heading?paragraphs.get(candidate.anchor.replace(/\d+$/,i=>String(Number(i)+1))):undefined;
      const lineage=continuation&&continuedHeading(quote,continuation);
      yield {...candidate,quote,...lineage?{lineage:lineage.text,continuation}:{}};
    }
  }
}

const normalized=(s:string)=>normalizeWord(s.replace(/\([٠-٩0-9]+\)/gu,' '))
  .replace(/\s+/gu,' ').trim().split(' ').map(w=>w==='ابي'||w==='ابا'?'ابو':w==='امرئ'?'امرؤ':w).join(' ');

export function continuedHeading(quote:string,continuation:string){
  if(!/^[٠-٩0-9]+\s*[-–]/u.test(quote))return;
  const next=normalized(continuation);
  if(!next.startsWith('ابن '))return;
  const heading=normalized(quote);
  const suffix=heading.match(/(?: ال\p{L}+ي[هة]?)+(?:\s*\*{1,2})?(?:\s*\(\p{L}+(?:\s*[،,]\s*\p{L}+)*\))?$/u);
  if(!suffix)return;
  const prefix=heading.slice(0,suffix.index);
  const tail=' بن '+next.slice(4);
  return {prefix,tail,text:prefix+tail};
}

export function verifyLineages(rows:Reading[]){
  const people=new Map<string,string>(),lineages=new Map<string,string>();
  for(const row of rows){
    if(row.status!=='accepted'||row.resolution!=='unique-uncontested')continue;
    const key=normalized(row.lineage.join(' بن '));
    if(people.has(key)&&people.get(key)!==row.person||lineages.has(row.person)&&lineages.get(row.person)!==key)
      throw Error('conflicting lineage '+row.anchor);
    people.set(key,row.person);
    lineages.set(row.person,key);
  }
}

export function resolveMention(row:Reading,quote:string,sourceHash:string,rules:string,continuation?:string) {
  let start=quote.indexOf(row.exact);
  for(let n=1;start>=0&&n<(row.occurrence??1);n++)start=quote.indexOf(row.exact,start+row.exact.length);
  if(digest(quote)!==row.paragraphHash||start<0||!row.occurrence&&start!==quote.lastIndexOf(row.exact))
    throw Error('changed or ambiguous person mention '+row.anchor);
  if(row.nextHash&&(!continuation||digest(continuation)!==row.nextHash))throw Error('changed continuation '+row.anchor);
  if(row.laqab&&(row.status!=='accepted'||!(' '+nameKey(row.exact)+' ').includes(' '+nameKey(row.laqab)+' ')))
    throw Error('unsupported laqab '+row.anchor);
  let personalName:string|undefined;
  let alternateName:string|undefined;
  if(row.status==='accepted'&&row.resolution==='name'&&row.reportedVariant){
    const parts=row.exact.match(/^([\p{L}\p{M}]+) (?:[-–] )?أ\p{M}*و\p{M}* ([\p{L}\p{M}]+) (?:[-–] )?((?:ا\p{M}*)?ب\p{M}*ن\p{M}*ت?\p{M}* [\p{L}\p{M} ]+)$/u);
    if(!parts||row.nextHash||row.kunya||nameKey(parts[1])===nameKey(parts[2])||
      / (بن|بنت|او|و) /u.test(nameKey(parts[3]))||
      /[\p{L}\p{M}]/u.test(quote[start-1]??'')||/[\p{L}\p{M}]/u.test(quote[start+row.exact.length]??''))
      throw Error('unsupported alternative names '+row.anchor);
    personalName=parts[1]+' '+parts[3];
    alternateName=parts[2]+' '+parts[3];
    if(nameKey(personalName)!==nameKey(row.name)||nameKey(alternateName)!==nameKey(row.reportedVariant))
      throw Error('unsupported alternative names '+row.anchor);
  }
  if(row.status==='accepted'&&row.resolution==='context'&&row.context.endsWith('، وأخوه: '+row.exact)){
    const family=row.context.match(/^[\p{L}\p{M}]+ (بن [\p{L}\p{M} ]+)، وأخوه: [\p{L}\p{M}]+$/u);
    if(!family||row.kunya||row.nextHash||row.variant||row.reportedVariant||
      start!==quote.indexOf(row.context)+row.context.length-row.exact.length||
      /[\p{L}\p{M}]/u.test(quote[start+row.exact.length]??''))
      throw Error('unsupported sibling context '+row.anchor);
    personalName=row.exact+' '+family[1];
    if(nameKey(personalName)!==nameKey(row.name))throw Error('unsupported sibling lineage '+row.anchor);
  }
  if(row.status==='accepted'&&row.resolution==='context'&&row.reportedVariant){
    const kunya=row.kunya?.name;
    const names=row.context.match(/، اسمه ([\p{L}\p{M}]+)، وقيل: ([\p{L}\p{M}]+)\.?$/u);
    if(!kunya||!row.exact.startsWith(kunya+' بن ')||!row.context.startsWith(row.exact)||
      !names||!/^(?: بن [\p{L}\p{M} ]+)?(?: ال[\p{L}\p{M}]+)*$/u.test(row.context.slice(row.exact.length,names.index))||
      row.nextHash||row.variant||nameKey(names[1])===nameKey(names[2]))throw Error('unsupported reported names '+row.anchor);
    const lineage=row.exact.slice(kunya.length);
    personalName=names[1]+lineage;
    alternateName=names[2]+lineage;
    if(nameKey(personalName)!==nameKey(row.name)||nameKey(alternateName)!==nameKey(row.reportedVariant))
      throw Error('unsupported reported names '+row.anchor);
  }
  if(row.kunya){
    const alias=nameKey(row.kunya.name);
    if(row.status!=='accepted'||!/^(ابو|ام) .+$/u.test(alias)||!row.kunya.support.trim())
      throw Error('unsupported kunya '+row.anchor);
    const suffix=quote.slice(start+row.exact.length).match(/^،\s+([\p{L}\p{M} ]+)/u)?.[1];
    const follows=row.resolution==='context'&&!!suffix&&(' '+nameKey(suffix)+' ').startsWith(' '+alias+' ')&&
      row.context.startsWith(row.exact+'، '+row.kunya.name);
    if(!alternateName&&!follows&&!(' '+nameKey(quote.slice(0,start))).endsWith(' '+alias)){
      if(row.resolution==='unique-uncontested')throw Error('unsupported kunya '+row.anchor);
      const boundary=[...row.exact.matchAll(/\s+/gu)].find(m=>nameKey(row.exact.slice(0,m.index))===alias);
      if(!boundary)throw Error('unsupported kunya '+row.anchor);
      const given=row.exact.slice(boundary.index+boundary[0].length);
      if(/^(بن|بنت)( |$)/u.test(nameKey(given)))throw Error('unsupported kunya '+row.anchor);
      personalName=extendLineage(quote,given,start+row.exact.length,nameKey(row.name));
      if(!personalName)throw Error('unsupported name after kunya '+row.anchor);
    }
  }
  if(row.status==='held')return;
  let continuationText='';
  if(row.status==='accepted'&&row.nextHash){
    const joined=continuedHeading(quote,continuation!);
    if(!joined||joined.prefix!==normalized(quote.slice(0,start+row.exact.length)))
      throw Error('unsupported heading continuation '+row.anchor);
    continuationText=joined.tail;
  }
  if(row.status==='accepted'&&row.resolution!=='unique-uncontested'){
    const mention=nameKey((personalName??row.exact)+continuationText);
    const variant=row.resolution==='context'?row.variant:undefined;
    const expected=nameKey(variant??row.name);
    if(variant&&(!row.nextHash||!row.name.endsWith('ى')||row.name.slice(0,-1)+'ا'!==variant))
      throw Error('unsupported spelling variant '+row.anchor);
    if(!expected||!(mention+' ').startsWith(expected+' '))throw Error('unsupported name '+row.anchor);
    if(row.resolution==='context'&&(!row.context.includes(row.exact)||!quote.includes(row.context)||row.context===row.exact))
      throw Error('unsupported identifying context '+row.anchor);
  }
  if(row.status==='accepted'&&row.resolution==='unique-uncontested'){
    const names=row.lineage.map(normalized);
    const exact=normalized(row.exact);
    const pair=names.slice(0,2).join(' بن ');
    let text=normalized(quote.slice(start));
    if(row.nextHash){
      if(exact!==names[0]&&exact!==pair)throw Error('unsupported heading continuation '+row.anchor);
      text=exact+continuationText;
    }
    const lineage=names.join(' بن ');
    if(names.some(n=>!/^\p{L}+(?: \p{L}+)*$/u.test(n)||n.split(' ').includes('بن'))||
      !row.nextHash&&exact!==pair||
      !text.startsWith(lineage)||/^[\p{L}\p{M}]/u.test(text.slice(lineage.length)))
      throw Error('unsupported lineage '+row.anchor);
  }
  const id=canonical(['PERSON_MENTION',work,row.anchor,start,row.person]);
  return {...row,id,source:work,sourceHash,rules,quote,...personalName?{personalName}:{},...alternateName?{alternateName}:{},...row.nextHash?{continuation}:{},start,end:start+row.exact.length};
}

export function mentionFacts(p:PersonMention,ref:string):Graph['entities'][number]['facts']{
  if(p.status!=='accepted')return [];
  const facts:Graph['entities'][number]['facts']=[];
  function add(predicate:string,value:string){
    facts.push({id:canonical(['mention-fact',ref,predicate]),...graphFact(predicate),value,evidence:[ref]});
  }
  const selected=p.resolution==='unique-uncontested'?p.lineage.slice(0,2).join(' بن '):
    p.resolution==='context'?p.variant??p.name:p.name;
  const expected=nameKey(selected);
  const words=((p.personalName??p.exact)+' '+(p.continuation??'')).replace(/\([٠-٩0-9]+\)/gu,' ').match(/[\p{L}\p{M}]+/gu)??[];
  let printed='';
  for(const word of words){
    printed=printed?printed+' '+word:word;
    if(nameKey(printed)===expected)break;
  }
  if(!expected||nameKey(printed)!==expected)throw Error('missing printed name '+p.anchor);
  const bareKunya=/^(?:ابو|ام) /u.test(expected)&&!/ (?:بن|بنت) /u.test(expected);
  add(bareKunya?'name.kunya':'name.full',printed);
  if(p.alternateName)add('name.variant',p.alternateName);
  if(p.kunya&&!bareKunya)add('name.kunya',p.kunya.name);
  if(p.laqab)add('name.laqab',p.laqab);
  return facts;
}

export function entryReadings(input:unknown,packet=siyarBatch()){
  const batch=z.object({fingerprint:z.string(),rows:readings}).strict().parse(input);
  const context=fingerprint({...packet,guide:{...packet.guide,guides:packet.guide.guides.map(g=>g.target)}});
  if(batch.fingerprint!==fingerprint(packet)&&(batch.fingerprint!==reviewed.packet||guideRevision('people',context)!==reviewed.context))throw Error('changed entry context or instructions');
  const paragraphs=new Map(packet.entries.flatMap(e=>e.paragraphs.map(p=>[p.anchor,p.text] as const)));
  for(const row of batch.rows){
    const quote=paragraphs.get(row.anchor);
    if(!quote||digest(quote)!==row.paragraphHash)throw Error('reading outside entry '+row.anchor);
  }
  return batch.rows;
}

export function peopleLayer():Graph {
  const rows=readings.parse(JSON.parse(readFileSync('data/graph/readings/person-readings.json','utf8')));
  const packet=siyarBatch();
  const saved=JSON.parse(readFileSync('data/graph/readings/siyar-v4-16-25.json','utf8'));
  const batch=entryReadings(saved,packet);
  const rules=saved.fingerprint;
  const graph:Graph={schema:1,target:'research',projection:'people-mentions',entities:[],relations:[],evidence:[],witnesses:[]};
  const seen=new Set<string>();
  verifyLineages([...rows,...batch]);
  for(const row of [...rows,...batch]){
    const key=row.anchor.split('-')[0],body=source(key);
    const [v,n]=key.split('/');
    const paragraphs=pageAnchors(Number(v),n,body);
    const quote=paragraphs.get(row.anchor);
    const next=paragraphs.get(row.anchor.replace(/\d+$/,i=>String(Number(i)+1)));
    if(!quote)throw Error('missing person passage '+row.anchor);
    const selector=canonical([row.anchor,row.exact,row.occurrence??1]);
    if(seen.has(selector))throw Error('duplicate person reading '+selector);
    seen.add(selector);
    const payload=resolveMention(row,quote,digest(body),batch.includes(row)?rules:reviewed.rules,next);
    if(!payload)continue;
    const id=canonical(['canonical',payload.id]),person=canonical(['PERSON',payload.person]);
    graph.witnesses!.push({id,payload,hash:hash(payload)});
    const existing=graph.entities.find(e=>e.id===person);
    const facts=mentionFacts(payload,id);
    if(existing){
      existing.attestations=[...existing.attestations,id];
      existing.facts.push(...facts);
    }else graph.entities.push({id:person,kind:'PERSON',attestations:[id],facts});
  }
  return graph;
}
