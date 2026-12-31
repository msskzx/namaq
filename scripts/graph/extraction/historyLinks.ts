import { consolidateRelations, filterSupport } from '../assembly/relations';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { nameKey } from '../resolution/identity';
import { sahihReader,sahihReference } from './sahihLinks';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { references,verifiedPassages } from './eventReadings';
import { canonical,digest,ordered,type Graph } from '../assembly/records';

export const attendanceKinds=['PARTICIPATED_IN','ABSENT_FROM'];
export const attendanceConflict=(has:(predicate:string)=>boolean)=>attendanceKinds.every(has);

const slug=z.string().regex(/^[a-z0-9-]+$/);
const link=z.object({
  predicate:z.enum(['PARTICIPATED_IN','ABSENT_FROM','INVOLVED_IN']),event:slug,person:slug,
  criterion:z.enum(['contextual','followup','attributed']).optional(),
  participantName:z.string().trim().min(2).optional(),
  basis:z.string().trim().min(1),passages:z.union([references,sahihReference]),
}).strict().refine(row=>!row.criterion||row.predicate==='INVOLVED_IN','A contextual or attributed role cannot establish attendance');

function support(row:z.infer<typeof link>,read:ReturnType<typeof sahihReader>){
  const {source,paragraphs}=Array.isArray(row.passages)?verifiedPassages(row.passages):read(row.passages);
  const person=keyOf('PERSON',row.person),event=keyOf('EVENT',row.event);
  if(row.participantName&&(row.predicate!=='PARTICIPATED_IN'||!paragraphs.some(p=>
    (' '+nameKey(p.passage)+' ').includes(' '+nameKey(row.participantName!)+' '))))throw Error('unbound participant name');
  const citation=digest(canonical(Array.isArray(row.passages)?row.passages.map(p=>p.anchor).sort():row.passages));
  return {id:keyOf('HISTORY_LINK',row.predicate,person,event,citation),person,event,source,role:row.basis,
    predicate:row.predicate,passages:paragraphs,...row.participantName?{participantName:row.participantName}:{},...row.criterion?{criterion:row.criterion}:{}};
}

export type HistoryLink=ReturnType<typeof support>;
export function historyLinks(graph:Graph,input:unknown=JSON.parse(readFileSync('data/graph/readings/history-links.json','utf8'))){
  const layer:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],witnesses:[],evidence:[]};
  const glossary=readingDefinitions();
  const ids=new Map(graph.entities.map(e=>[e.id,e.kind]));
  const seen=new Set(graph.relations.flatMap(e=>e.evidence));
  const read=sahihReader();
  for(const row of z.array(link).parse(input)){
    const payload=support(row,read);
    const {person:from,event:to,predicate:kind}=payload;
    const definition=glossary.find(d=>d.id===kind);
    if(graph.target!=='research'||definition?.kind!=='relation'||ids.get(from)!=='PERSON'||ids.get(to)!=='EVENT'||
      !definition.source.includes('PERSON')||!definition.target.includes('EVENT'))throw Error('invalid history endpoints '+payload.id);
    const id=keyOf('history-link',payload.id);
    const ref=keyOf('canonical',payload.id);
    if(seen.has(ref))throw Error('duplicate history link '+id);
    seen.add(ref);
    layer.witnesses!.push({id:ref,hash:digest(canonical(payload)),payload});
    layer.relations.push({id,kind,source:from,target:to,evidence:[ref],qualifiers:[]});
  }
  return ordered({...layer,relations:consolidateRelations(layer.relations)});
}

export function verifyHistoryLinks(graph:Graph){
  const witnesses=graph.witnesses?.filter(w=>'passages' in w.payload)??[];
  if(!witnesses.length)return graph;
  const refs=new Set(witnesses.map(w=>w.id));
  const relations=filterSupport(graph.relations,ref=>refs.has(ref));
  const core={...graph,relations:filterSupport(graph.relations,ref=>!refs.has(ref))};
  const expected=historyLinks(core);
  const actual=ordered({...graph,entities:[],evidence:[],relations,witnesses});
  if(canonical(actual)!==canonical(expected))throw Error('history link mismatch');
  return core;
}
