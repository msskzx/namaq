import { eventValue } from '../../../src/lib/knowledge/domains/history';
import { graphFact } from '../../../shared/graphGlossary';
import { saysExpedition } from '../../../src/lib/model/eventKind';
import { eventKinds } from '../../../src/lib/model/types';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';
import { controlledValues,normalizedTerm,term,valueKey,type Vocabulary } from '../../glossary/values';
import { loadRegistry } from '../../../src/lib/glossary/registry';

export function vocabulary(){
  return loadRegistry().values;
}

const selection=z.object({event:z.string().min(1),report:z.array(z.string()).min(2),predicate:z.enum(['event.type','event.kind']),value:term,quote:z.string().trim().min(1)}).strict();
export type Use={entity:string;name:string;citation:string;quote:string;ref:string};
export type Group={predicate:string;value:string;uses:Use[]};

export function classifier(values:Vocabulary){
  const {known,allowed}=controlledValues(loadRegistry().entries,values);
  const pending=new Map<string,Group>();
  function resolve(predicate:string,raw:string,use:Use){
    if(!allowed.get(predicate)?.includes(JSON.parse(use.entity)[0]))throw Error('wrong classification target '+predicate);
    const value=normalizedTerm(term.parse(raw));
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
  const claims=new Map(graph.evidence.map(({evidence})=>[evidence.id,evidence]));
  function expeditionFact(kind:Fact,entity:string):Fact{
    const [first,...rest]=kind.evidence.filter(ref=>claims.has(ref));
    if(!first)throw Error('missing event kind evidence '+kind.id);
    for(const ref of [first,...rest]){
      const claim=claims.get(ref)!;
      if(claim.subject.key!==entity||claim.assertion.predicate!=='event.kind'||eventValue(claim)!==kind.value)
        throw Error('invalid event kind '+kind.id);
    }
    return {...kind,evidence:[first,...rest]};
  }
  function classifyEvent(predicate:string,raw:string,use:Use){
    const {entity,ref}=use;
    const expedition=predicate==='event.kind';
    if(expedition){
      if(!Object.hasOwn(eventKinds,raw))throw Error('Unknown expedition '+raw);
      const word=eventKinds[raw as keyof typeof eventKinds];
      if(!saysExpedition(use.quote,word))throw Error(use.citation+' does not say «'+word+'»');
    }
    const value=expedition?raw:resolve(predicate,raw,use);
    if(!value)return;
    const id=keyOf('classification',entity,predicate,value);
    const kind=expedition&&entities.get(entity)?.facts.find(f=>f.id!==id&&f.predicate==='TYPE'&&f.role==='expedition'&&f.value===value);
    if(kind){
      const fact=facts.get(kind.id)?.fact??expeditionFact(kind,entity);
      if(!fact.evidence.includes(ref))fact.evidence=[...fact.evidence,ref];
      facts.set(kind.id,{entity,fact});
      return;
    }
    const prior=facts.get(id);
    if(!prior)facts.set(id,{entity,fact:{id,...graphFact(predicate),value,evidence:[ref]}});
    else if(!prior.fact.evidence.includes(ref))prior.fact.evidence=[...prior.fact.evidence,ref];
  }
  for(const {id:ref,payload:p} of graph.witnesses??[]){
    if('paragraphs' in p&&(p.type||p.expedition)){
      const citation='Siyar '+p.paragraphs.map(r=>r.anchor).join(', ');
      const use={entity:p.event,name:p.name,citation,quote:p.paragraphs.map(r=>r.passage).join('\n'),ref};
      if(p.type)classifyEvent('event.type',p.type,use);
      if(p.expedition)classifyEvent('event.kind',p.expedition,use);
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
