import { BUKHARI_BADR,entitiesOf } from '../../../src/lib/model/checkInputs';
import { readdirSync } from 'node:fs';
import { loadBatch } from '../../../src/lib/history/loadBatch';
import type { Catalog } from '../../../src/lib/catalog/types';
import type { AppPerson } from '../../../shared/tarajim';
import type { Graph } from '../assembly/records';
import type { Written } from './compareMain';

export type Source='sahih'|'siyar';
export function reviewedIds(graph:Graph){
  return new Set(graph.evidence.flatMap(r=>'review' in r&&r.review?.record===r.evidence.id&&r.review.revision===r.hash?[r.evidence.id]:[]));
}

export function sourceOf(ref:string):Source|undefined {
  if(ref===BUKHARI_BADR)return 'sahih';
  if(/^(hadith:(bukhari|muslim):|sahih-(al-bukhari|muslim)$)/.test(ref))return 'sahih';
  if(/^siyar-alam-al-nubala-risalah(:|$)|^siyar-[^#]+#/.test(ref))return 'siyar';
}

export function sourceBaseline(input:Written[],catalog:Catalog,people:AppPerson[]){
  const claims=new Map(readdirSync('data/history/batches').flatMap(d=>loadBatch('data/history/batches/'+d).batch.claims.map(c=>[c.key,c.citations.map(t=>t.sourceSlug)] as const)));
  const roster=new Map<string,string[]>();
  for(const b of catalog.battles)for(const p of b.participants){
    const key=b.slug+'/'+p.person;
    if(Array.isArray(p.claims))roster.set(key,[...roster.get(key)??[],...p.claims]);
  }
  for(const {event,agent,source} of entitiesOf(catalog).namedIn){
    const key=event+'/'+agent;
    roster.set(key,[...roster.get(key)??[],source]);
  }
  const refs=(keys:readonly string[])=>keys.flatMap(k=>claims.get(k.replace(/^claim:/,''))??[k]);
  return (source:Source)=>{
    const belongs=(ref:string)=>sourceOf(ref)===source;
    const entities=new Map<string,Set<string>>();
    function recordSource(item:string,sources:string[]){
      const found=sources.filter(belongs);
      if(!found.length)return;
      const set=entities.get(item)??new Set<string>();
      for(const ref of found)set.add(ref);
      entities.set(item,set);
    }
    const links=input.flatMap(r=>{
      const keys=r.t==='PARTICIPATED_IN'&&r.from.startsWith('battle:')?roster.get(r.from.slice(7)+'/'+r.to.slice(7)):undefined;
      const src=refs([...r.src,...keys??[]]).filter(belongs);
      if(!src.length)return [];
      recordSource(r.from,src);recordSource(r.to,src);
      return [{...r,src:[...new Set([...src,...r.src.filter(k=>refs([k]).some(belongs))])]}];
    });
    for(const p of people){
      if(p.entry?.unit)recordSource('person:'+p.slug,[p.entry.unit+'#']);
    }
    for(const [kind,records] of [['battle',catalog.battles],['event',catalog.events],['utterance',catalog.utterances]] as const){
      for(const record of records){
        const fields=Object.values(record.fields??{}) as {claims?:unknown}[];
        if('textArabic' in record)fields.push(record.textArabic);
        recordSource(kind+':'+record.slug,fields.flatMap(f=>Array.isArray(f.claims)?refs(f.claims):[]));
      }
    }
    for(const p of catalog.places??[])recordSource('place:'+p.slug,p.books.map(b=>b.source));
    return {entities,links};
  };
}

export function sourceGraph(graph:Graph,source:Source):Graph {
  const evidence=graph.evidence.filter(({evidence:e})=>e.citations.some(c=>c.unit===e.unit.id&&sourceOf(c.witness.slug)===source));
  const matches=new Set(evidence.map(r=>r.evidence.id));
  const report=(id:string)=>{
    const [kind,book]=JSON.parse(id);
    return kind==='HADITH'?source==='sahih'&&['bukhari','muslim'].includes(book):kind==='PAGE'&&sourceOf(book)===source;
  };
  const stories=new Set(graph.witnesses?.flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'&&report(p.report)?[p.id]:[]));
  const witnesses=graph.witnesses?.filter(({payload:p})=>{
    if('story' in p)return stories.has(p.story);
    if('passages' in p||'paragraphs' in p||'paragraphHash' in p||'excerpts' in p||'place' in p)return sourceOf(p.source)===source;
    if('report' in p)return report(p.report);
    return 'hadith' in p&&source==='sahih';
  });
  for(const w of witnesses??[])matches.add(w.id);
  const relations=graph.relations.flatMap(r=>{
    const evidence=r.evidence.filter(k=>matches.has(k));
    return evidence.length?[{...r,evidence:[evidence[0],...evidence.slice(1)] as const}]:[];
  });
  const endpoints=new Set(relations.flatMap(r=>[r.from,r.to]));
  const entities=graph.entities.filter(e=>endpoints.has(e.id)||e.attestations.some(ref=>matches.has(ref))).map(e=>{
    if(e.kind!=='PLACE')return e;
    const [first,...other]=e.attestations.filter(ref=>matches.has(ref));
    if(!first)throw Error('missing source for place '+e.id);
    return {...e,attestations:[first,...other] as const,facts:e.facts.flatMap(f=>{
      const [ref,...rest]=f.evidence.filter(k=>matches.has(k));
      return ref?[{...f,evidence:[ref,...rest] as const}]:[];
    })};
  });
  return {...graph,evidence,witnesses,relations,entities};
}
