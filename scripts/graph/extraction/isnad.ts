import { narratorBasis } from './narratorBasis';
import { routeReview } from './routeReview';
import { splitRoute,type SahihRoute } from '@shared/sahih';
import { loadReviews } from '../../../src/lib/model/review';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { modeKeyOf } from '../../../src/lib/model/modes';
import type { Entity } from '../../../src/lib/knowledge/types';
import { canonical,digest,ordered,type Graph } from '../assembly/records';

function positions(route:SahihRoute) {
  const text=splitRoute(route).chain;
  let end=0;
  const take=(value:string)=>{
    const start=text.indexOf(value,end);
    if (start<0 || !value.trim() || /[^\s،.:؛]/u.test(text.slice(end,start))) end=-1;
    else end=start+value.length;
    return {start,end,value};
  };
  return (route.chain??[]).map(link=>{
    if (end<0) return;
    const mode=take(link.mode);
    if (mode.end<0) return;
    const name=take(link.name);
    if (name.end<0) return;
    const modeKey=modeKeyOf(link.mode);
    return {name,mode,modeKey};
  });
}

type Source={report:string;edition:string;route:number;sourceHash:string;record:SahihRoute};
type Candidate={person:string;basis:{unit:string;span:string;quote:string;pageHash:string};status:'REVIEWED'|'DISPUTED'|'PROPOSED';review?:string};
export type RouteInput=Source & {state:'COMPLETE'|'DEFERRED';gaps:number[];segments?:Record<number,string>;identifications:Candidate[][]};
export function reviewKey(input:RouteInput,index:number,candidate:string) {
  return digest(canonical({...input,index,candidate,identifications:input.identifications.map(group=>
    group.map(({person,basis,status})=>({person,basis,status})))}));
}
export type Transmission={id:string;isnad:RouteInput;position:number;modeKey:string;disputed:boolean;
  spans:ReturnType<typeof positions>;from:string;to:string};

export function auditRoutes(graph:Graph) {
  return (graph.witnesses??[]).flatMap(({id,payload})=>'hadith' in payload?routeReview(payload).map((entry,i)=>{
    const route=payload.hadith.routes[i];
    const spans=positions(route);
    const pairs=spans.slice(1).map((source,j)=>({position:j,transmitter:spans[j],source,
      reason:!source || !spans[j]?'check printed boundaries':!source.modeKey?'verify mode':'needs reviewed identities and continuity'}));
    return {witness:id,route:i,pairs,reason:entry.reason};
  }):[]);
}

export function isnad(inputs:RouteInput[]):Graph {
  const graph:Graph={schema:1,target:'research',projection:'isnad',entities:[],relations:[],witnesses:[],evidence:[]};
  const reviews=loadReviews('.');
  const basis=inputs.length?narratorBasis():undefined;
  const seen=new Set<string>();
  const segments=new Map<string,string>();
  const entities=new Map<string,Entity>();
  for (const input of inputs.toSorted((a,b)=>canonical(a)<canonical(b)?-1:1)) {
    const {report,edition,route,record,state,gaps,identifications}=input;
    const occurrence=keyOf(report,edition,String(route));
    if (seen.has(occurrence)) throw new Error('duplicate route');
    seen.add(occurrence);
    for (const [index,segment] of Object.entries(input.segments??{})) {
      const identity=canonical(identifications[Number(index)].map(c=>[c.person,c.status]).sort());
      if (!segment || (segments.has(segment) && segments.get(segment)!==identity)) throw new Error('conflicting segment');
      segments.set(segment,identity);
    }
    if (state!=='COMPLETE' || !report || !edition || !Number.isSafeInteger(route) || route<0 ||
        !input.sourceHash || !record.pages.length || !record.volume || !record.isnadEnd || record.isnadEnd>record.text.length) continue;
    const [kind,book,n]=JSON.parse(report);
    if (kind!=='HADITH' || book!=='bukhari') continue;
    const registered=sahih(book,Number(n));
    if (registered.id!==report || registered.source.hash!==input.sourceHash || registered.edition.edition!==edition ||
        canonical(registered.hadith.routes[route]??null)!==canonical(record)) continue;
    const spans=positions(record);
    const usable=identifications.map((group,i)=>group.length && new Set(group.map(c=>c.person)).size===group.length && group.every(c=>
      c.person.trim() && spans[i] && basis?.(c.basis,spans[i].name.value,c.person) && c.review && reviews.some(r=>
        r.record===c.review && r.revision===reviewKey(input,i,c.person) && r.qualification.trim() && r.date && r.reviewer.trim()) &&
      (group.length===1?c.status==='REVIEWED':c.status==='DISPUTED'))?group:[]);
    for (let j=1;j<spans.length;j++) {
      const modeKey=spans[j]?.modeKey;
      if (typeof modeKey!=='string' || !spans[j-1] || gaps.includes(j)) continue;
      for (const a of usable[j-1]??[]) for (const b of usable[j]??[]) {
        if (a.person===b.person) continue;
        const from=keyOf('PERSON',a.person),to=keyOf('PERSON',b.person);
        const id=keyOf('NARRATED_FROM',edition,report,String(route),String(j-1),from,to);
        const ref=keyOf('canonical',id);
        const payload:Transmission={id,isnad:input,position:j-1,modeKey,spans,from,to,
          disputed:a.status==='DISPUTED'||b.status==='DISPUTED'};
        graph.witnesses!.push({id:ref,payload,hash:digest(canonical(payload))});
        for (const key of [from,to]) {
          const prior=entities.get(key);
          entities.set(key,{id:key,kind:'PERSON',facts:[],attestations:[...prior?.attestations??[],ref]});
        }
        graph.relations.push({id,kind:'NARRATED_FROM',from,to,evidence:[ref],qualifiers:[]});
      }
    }
  }
  if (!graph.witnesses!.length) delete graph.witnesses;
  return ordered({...graph,entities:[...entities.values()]});
}

export function checkIsnad(graph:Graph) {
  const inputs=new Map<string,RouteInput>();
  for (const {payload} of graph.witnesses??[]) {
    if (!('isnad' in payload)) throw new Error('missing route');
    const input=payload.isnad;
    inputs.set(canonical(input),input);
  }
  if (canonical(isnad([...inputs.values()]))!==canonical(ordered(graph)))
    throw new Error('invalid isnad');
}
