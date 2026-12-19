import surahs from '@shared/data/quran/surahs.json';
import { readdirSync } from 'node:fs';
import { loadIdentities,loadTitles } from '../../src/lib/catalog/identity';
import type { CatalogStoryAyat } from '../../src/lib/catalog/types';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { loadGlossary } from '../../src/lib/glossary/registry';
import type { Definition } from '../../src/lib/glossary/schema';
import { checkApproval,type ClaimRecord } from '../../src/lib/history/batchSchema';
import { loadBatch } from '../../src/lib/history/loadBatch';
import { citation,keyOf } from '../../src/lib/knowledge/evidence';
import { location } from '../../src/lib/knowledge/domains/history';
import type { sahih } from '../../src/lib/knowledge/domains/hadith';
import { unitLookup } from '../../src/lib/model/review';
import type { WorkFolder } from '../../src/lib/model/types';
import { fields,guideFor } from '../glossary/compatibility';
import type { Graph } from './package';

const endpoint = (kind:string,slug:string)=>keyOf(kind==='BATTLE'?'EVENT':kind,slug);
export function matchIndex(graph:Pick<Graph,'relations'|'entities'>) {
  const keys = new Map<string,string[]>();
  function add(predicate:string,from:string,to:string,id:string) {
    const key=keyOf(predicate,from,to);
    if (!keys.has(key)) keys.set(key,[]);
    keys.get(key)!.push(id);
  }
  for (const edge of graph.relations) {
    add(edge.kind,edge.from,edge.to,edge.id);
    if (['MARRIED','SIBLING_OF'].includes(edge.kind) && edge.to!==edge.from) add(edge.kind,edge.to,edge.from,edge.id);
  }
  for (const e of graph.entities) for (const f of e.facts)
    if (f.predicate==='title') add('title',e.id,keyOf('TITLE',String(f.value)),f.id);
  return (predicate:string,from:string,to:string)=>keys.get(keyOf(predicate,from,to))??[];
}

export function reviewClaims(entries:Definition[],match:ReturnType<typeof matchIndex>,claims:ClaimRecord[]) {
  return claims.map(claim=>{
    const field=claim.field && fields.get(claim.field);
    if (claim.field && !field) throw new Error('unknown field '+claim.key);
    const base={claim,field,matches:[] as string[],from:undefined as string|undefined,to:undefined as string|undefined};
    if (!claim.relationshipType) return {...base,reason:'field review'};
    if (!claim.relatedSubjectKind || !claim.relatedSubjectSlug) throw new Error('missing endpoint '+claim.key);
    if (claim.key==='mutah/zayd-command' && claim.relationshipType==='PARTICIPATED_IN' &&
        claim.subjectKind==='BATTLE' && claim.relatedSubjectKind==='PERSON') return {...base,reason:'appointment'};
    const rule=guideFor(entries,claim.relationshipType,claim.subjectKind,claim.relatedSubjectKind);
    if (rule.direction==='review') return {...base,rule,reason:'direction'};
    const a=endpoint(claim.subjectKind,claim.subjectSlug);
    const b=endpoint(claim.relatedSubjectKind,claim.relatedSubjectSlug);
    const [from,to]=rule.direction==='reverse'?[b,a]:[a,b];
    const matches=match(rule.target,from,to);
    return {claim,field,rule,from,to,matches,reason:matches.length?'compare evidence':'inspect statement and identities'};
  });
}

export function routeReview(report:ReturnType<typeof sahih>) {
  return report.hadith.routes.map((route,i)=>{
    const chain=route.chain??[];
    return {witness:keyOf('canonical',report.id),route:i,
      reason:chain.length?'verify narrator identities and continuity':'read route before identification',
      pairs:chain.slice(1).map((source,j)=>({transmitter:chain[j],source}))};
  });
}

export function verseReview(range:CatalogStoryAyat,match:ReturnType<typeof matchIndex>) {
  const [chapter,start]=range.from.split(':').map(Number);
  const [last,end]=range.to.split(':').map(Number);
  const surah=surahs.find(s=>s.number===chapter);
  if (!surah || chapter!==last || range.from!==chapter+':'+start || range.to!==chapter+':'+end ||
      !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end<start || start<1 || end>surah.numberOfAyat)
    throw new Error('invalid catalog range '+range.from+' '+range.to);
  const check=range.kind==='RECITED'?'RECITED_IN':range.about?'REVEALED_ABOUT':'verify revelation subject';
  const matches=range.kind==='REVEALED_ABOUT' && range.about ?
    Array.from({length:end-start+1},(_,i)=>{
      const address=chapter+':'+(start+i);
      return {address,edges:match('REVEALED_ABOUT',keyOf('PERSON',range.about!),keyOf('AYAH',address))};
    }) : [];
  return {range,check,matches,reason:'compare the attributed range as a whole before accepting any link'};
}

export async function reconciliation(graph:Graph,folders:WorkFolder[]) {
  const entries=loadGlossary();
  const match=matchIndex(graph);
  const known=new Set(graph.entities.map(e=>e.id));
  const batches=readdirSync('data/history/batches').sort().map(dir=>{
    const path='data/history/batches/'+dir;
    const {batch}=loadBatch(path);
    return {path,approval:checkApproval(batch),records:reviewClaims(entries,match,batch.claims)};
  });
  const catalog=await loadCatalog();
  const identities=[...loadIdentities().keys()].sort().map(slug=>({slug,inGraph:known.has(keyOf('PERSON',slug))}));
  const titles=[...loadTitles().keys()].sort().map(slug=>({slug,
    holders:graph.entities.filter(e=>e.facts.some(f=>f.predicate==='title' && f.value===slug)).map(e=>e.id)}));
  const roster=catalog.battles.flatMap(b=>b.participants.map(p=>{
    const from=keyOf('PERSON',p.person);
    const to=keyOf('EVENT',b.slug);
    const predicate=p.relation??'PARTICIPATED_IN';
    const matches=match(predicate,from,to);
    return {from,to,predicate,record:p,matches,reason:matches.length?'compare status and testimony':'read attendance evidence'};
  }));
  const places=catalog.battles.map(b=>({battle:b.slug,place:b.place,locator:location(b,catalog.places??[]),
    reason:b.place?'verify event at place':'missing place'}));
  const moments=catalog.battles.flatMap(b=>(b.moments??[]).map((moment,i)=>({
    battle:b.slug,index:i,moment,reason:'resolve named people and transmission before linking',
  })));
  const events=catalog.events.map(event=>{
    const to=keyOf('EVENT',event.slug);
    const reports=event.reports??[];
    return {event:event.slug,inGraph:known.has(to),people:event.people.map(p=>({
      from:keyOf('PERSON',p.person),to,predicate:'INVOLVED_IN',claims:p.claims,
      reason:'identify a stated role before adapting the event. A mention alone is insufficient',
      mentions:reports.flatMap((r,i)=>r.moments.flatMap((m,j)=>m.people.includes(p.person)?[{report:i,moment:j}]:[])),
    })),reports,verses:(event.ayat??[]).map(range=>verseReview(range,match))};
  });
  const utterances=catalog.utterances.map(record=>({record,reason:'verify the speaker, subject and occasion separately against the quoted source',links:[
    ['SPOKEN_BY','PERSON',record.speaker],['ABOUT_PERSON','PERSON',record.subject],
    ['SAID_DURING','EVENT',record.event],['SAID_DURING','BATTLE',record.battle],
  ].flatMap(([predicate,kind,slug])=>slug && kind?[{predicate,from:keyOf('UTTERANCE',record.slug),to:endpoint(kind,slug)}]:[])}));
  const lookup=unitLookup(folders);
  const isnads=folders.flatMap(f=>f.units.flatMap(u=>u.reports.flatMap(report=>report.isnadSpan ?
    [{report,quote:citation(lookup,u.unit.id,report.isnadSpan)}]:[])));
  const routes=graph.witnesses?.flatMap(w=>'hadith' in w.payload?routeReview(w.payload):[])??[];
  return {status:'review only',batches,identities,titles,roster,places,events,utterances,
    moments,orderings:(catalog.orderings??[]).map(record=>({record,reason:'retain the cited ordering without deriving a date'})),
    isnads,routes};
}
