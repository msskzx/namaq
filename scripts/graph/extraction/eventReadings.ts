import { eventKinds } from '../../../src/lib/model/types';
import { z } from 'zod';
import { readFileSync } from 'node:fs';
import { eventPassages } from './entry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from '../assembly/records';

const text=z.string().trim().min(1);
export const references=z.array(z.object({anchor:text.regex(/^\d+\/\d+-p\d+$/),hash:text})).min(1);
const reading=z.object({
  slug:text.regex(/^[a-z0-9-]+$/),name:text,basis:text,type:text.optional(),
  expedition:z.enum(Object.keys(eventKinds)).optional(),
  passages:references,
}).strict();

export function verifiedPassages(passages:z.infer<typeof references>){
  const {source,paragraphs:available}=eventPassages(passages.map(p=>p.anchor.split('-')[0]));
  const anchors=new Set<string>();
  const paragraphs=passages.map(({anchor,hash})=>{
    const found=available.find(p=>p.anchor===anchor);
    if(!found||found.hash!==hash||anchors.has(anchor))throw Error('invalid event passage '+anchor);
    anchors.add(anchor);
    return {anchor,passage:found.text};
  });
  return {source,paragraphs};
}

function resolve(selection:z.infer<typeof reading>){
  const {slug,name,basis,type,expedition,passages}=selection;
  const event=keyOf('EVENT',slug);
  const {source,paragraphs}=verifiedPassages(passages);
  return {id:keyOf('EVENT_READING',event,...paragraphs.map(p=>p.anchor)),event,source,name,basis,paragraphs,...type?{type}:{},...expedition?{expedition}:{}};
}

export type EventReading=ReturnType<typeof resolve>;

export function eventLayer(input:unknown=JSON.parse(readFileSync('data/graph/readings/siyar-events.json','utf8'))){
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[],witnesses:[]};
  for(const row of z.array(reading).parse(input)){
    const payload=resolve(row);
    const id=keyOf('canonical',payload.id);
    if(graph.entities.some(e=>e.id===payload.event))throw Error('duplicate event reading '+row.slug);
    graph.witnesses!.push({id,hash:digest(canonical(payload)),payload});
    graph.entities.push({id:payload.event,kind:'EVENT',attestations:[id],facts:[]});
  }
  return graph;
}

export function verifyEventReadings(graph:Graph){
  const actual=graph.witnesses?.filter(w=>'paragraphs' in w.payload)??[];
  if(!actual.length)return;
  const expected=eventLayer();
  const witnesses=new Map(actual.map(w=>[w.id,w]));
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  if(actual.length!==expected.witnesses!.length||expected.witnesses!.some(w=>{
    const found=witnesses.get(w.id);
    return !found||canonical(found)!==canonical(w);
  })||expected.entities.some(e=>!entities.get(e.id)?.attestations.includes(e.attestations[0])))
    throw Error('event reading mismatch');
}
