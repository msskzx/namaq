import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';
import { researchGlossary } from './glossary';

export const vocabularyPath='data/graph/vocabulary/vocabulary.json';
const term=z.string().trim().min(1).max(80).refine(v=>v.toUpperCase()!=='OTHER'&&!/[\r\n]/.test(v));
const dictionary=z.record(z.string(),z.array(term));
export type Vocabulary=z.infer<typeof dictionary>;
export function vocabulary():Vocabulary{
  return dictionary.parse(JSON.parse(readFileSync(vocabularyPath,'utf8')));
}

const selection=z.object({event:z.string().min(1),report:z.array(z.string()).min(2),predicate:z.string(),value:term,quote:z.string().trim().min(1)}).strict();
export type Use={entity:string;name:string;citation:string;quote:string;ref:string};
export type Group={predicate:string;value:string;uses:Use[]};
export const valueKey=(predicate:string,value:string)=>keyOf(predicate,value.normalize('NFC').trim().replace(/\s+/gu,' ').toUpperCase());

export function classifier(values:Vocabulary){
  const glossary=researchGlossary();
  const known=new Map<string,string>();
  const allowed=new Map<string,string[]>();
  for(const [predicate,terms] of Object.entries(values)){
    const d=glossary.find(d=>d.id===predicate);
    if(!d||d.kind!=='property'||d.shape!=='classified')throw Error('uncontrolled property '+predicate);
    allowed.set(predicate,d.from);
    for(const value of terms){
      const key=valueKey(predicate,term.parse(value));
      if(known.has(key))throw Error('duplicate vocabulary value '+key);
      known.set(key,value);
    }
  }
  const pending=new Map<string,Group>();
  function resolve(predicate:string,raw:string,use:Use){
    if(!allowed.get(predicate)?.includes(JSON.parse(use.entity)[0]))throw Error('wrong classification target '+predicate);
    const value=term.parse(raw).normalize('NFC').replace(/\s+/gu,' ');
    const key=valueKey(predicate,value);
    const accepted=known.get(key);
    if(accepted)return accepted;
    const group=pending.get(key)??{predicate,value,uses:[]};
    if(!group.uses.some(u=>u.entity===use.entity&&u.ref===use.ref&&u.quote===use.quote))group.uses.push(use);
    pending.set(key,group);
  }
  return {resolve,pending};
}

export function classifications(graph:Graph,values=vocabulary(),input:unknown=JSON.parse(readFileSync('data/graph/decisions/event-classifications.json','utf8'))){
  const {resolve,pending}=classifier(values);
  const stories=new Map<string,{ref:string;name:string;quote:string}>();
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const facts=new Map<string,{entity:string;fact:Fact}>();
  function classifyEvent(predicate:string,raw:string,use:Use){
    const {entity,ref}=use;
    const value=resolve(predicate,raw,use);
    if(!value)return;
    const kind=entities.get(entity)?.facts.find(f=>f.predicate==='event.kind' && f.value===value);
    if(kind && predicate==='event.type'){
      const fact=facts.get(kind.id)?.fact??{...kind,evidence:[kind.evidence[0]] as Fact['evidence']};
      if(!fact.evidence.includes(ref))fact.evidence=[...fact.evidence,ref];
      facts.set(kind.id,{entity,fact});
      return;
    }
    const id=keyOf('classification',entity,predicate,value);
    const prior=facts.get(id);
    if(!prior)facts.set(id,{entity,fact:{id,predicate,value,evidence:[ref]}});
    else if(!prior.fact.evidence.includes(ref))prior.fact.evidence=[...prior.fact.evidence,ref];
  }
  for(const {id:ref,payload:p} of graph.witnesses??[]){
    if('paragraphs' in p&&p.type){
      const citation='Siyar '+p.paragraphs.map(r=>r.anchor).join(', ');
      classifyEvent('event.type',p.type,{entity:p.event,name:p.name,citation,quote:p.paragraphs.map(r=>r.passage).join('\n'),ref});
    }
    if('origin' in p&&p.origin==='catalog')stories.set(p.id,{ref,name:p.name,quote:p.quote});
    if('place' in p&&p.classification){
      const {predicate,value}=p.classification;
      resolve(predicate,value,{entity:p.place,name:p.basis,citation:p.citation,quote:p.passage,ref});
    }
  }
  for(const row of z.array(selection).parse(input)){
    const entity=keyOf('EVENT',row.event);
    const story=stories.get(keyOf('CATALOG_STORY',entity,keyOf(...row.report)));
    if(!story||!entities.get(entity)?.attestations.includes(story.ref)||!story.quote.includes(row.quote)||
      story.quote.indexOf(row.quote)!==story.quote.lastIndexOf(row.quote))throw Error('unverified classification '+row.event);
    const {predicate,quote,report}=row;
    const citation=report[0]==='HADITH'?report.slice(1).join(' '):report[1]+' '+report[2]+'/'+report[3]+(report[4]!==report[3]?'–'+report[4]:'');
    classifyEvent(predicate,row.value,{entity,name:story.name,citation,quote,ref:story.ref});
  }
  return {facts,groups:[...pending.values()].sort((a,b)=>b.uses.length-a.uses.length||a.value.localeCompare(b.value,'en'))};
}
