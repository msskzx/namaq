import { normalizeWord } from '../../../shared/quran/normalize';
import { propertyValue } from '../../../src/lib/knowledge/domains/people';
import { loadTitles } from '../../../src/lib/catalog/identity';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';

export function laqabFacts(graph:Graph){
  const titles=loadTitles();
  const facts=new Map<string,{person:string;fact:Fact}>();
  for(const {evidence:e} of graph.evidence){
    if(e.assertion.predicate!=='LAQAB')continue;
    const v=e.assertion.value;
    const name='classified' in v?titles.get(v.classified)?.name:String(propertyValue(e));
    if(!name)throw Error('unknown title '+e.id);
    const person=e.subject.key;
    const id=keyOf('laqab',person,normalizeWord(name));
    const prior=facts.get(id);
    if(prior)prior.fact.evidence=[...prior.fact.evidence,e.id];
    else facts.set(id,{person,fact:{id,predicate:'LAQAB',value:name,evidence:[e.id]}});
  }
  return facts;
}

export function consolidateTitles(graph:Graph){
  const people=new Map(graph.entities.map(e=>[e.id,e]));
  for(const e of graph.entities)e.facts=e.facts.filter(f=>f.predicate!=='LAQAB'||f.id.startsWith('["mention-fact",'));
  for(const {person,fact} of laqabFacts(graph).values())people.get(person)!.facts.push(fact);
}
