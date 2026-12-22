import { normalizeWord } from '../../../shared/quran/normalize';
import { propertyValue } from '../../../src/lib/knowledge/domains/people';
import names from '../../../data/graph/vocabulary/title-names.json';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';

export function laqabFacts(graph:Graph){
  const titles=new Map(Object.entries(names));
  const facts=new Map<string,{person:string;fact:Fact}>();
  for(const {evidence:e} of graph.evidence){
    if(!['title','name.laqab'].includes(e.assertion.predicate))continue;
    const v=e.assertion.value;
    const name='classified' in v?titles.get(v.classified):String(propertyValue(e));
    if(!name)throw Error('unknown title '+e.id);
    const person=e.subject.key;
    const id=keyOf('laqab',person,normalizeWord(name));
    const prior=facts.get(id);
    if(prior)prior.fact.evidence=[...prior.fact.evidence,e.id];
    else facts.set(id,{person,fact:{id,predicate:'name.laqab',value:name,evidence:[e.id]}});
  }
  return facts;
}

export function consolidateTitles(graph:Graph){
  const people=new Map(graph.entities.map(e=>[e.id,e]));
  for(const e of graph.entities)e.facts=e.facts.filter(f=>f.predicate!=='title'&&(f.predicate!=='name.laqab'||f.id.startsWith('["mention-fact",')));
  for(const {person,fact} of laqabFacts(graph).values())people.get(person)!.facts.push(fact);
}
