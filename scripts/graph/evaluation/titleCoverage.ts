import { loadTitles } from '../../../src/lib/catalog/identity';
import type { AppPerson } from '../../../shared/tarajim';
import type { Graph } from '../assembly/records';
import { reviewedIds,sourceOf,type Source } from './sourceCoverage';

export function titleCoverage(graph:Graph,people:Pick<AppPerson,'slug'|'titles'>[],book?:Source){
  const titles=loadTitles();
  const reviewed=reviewedIds(graph);
  const all=new Set<string>();
  const baseline=new Map<string,Set<string>>();
  for(const person of people)for(const t of person.titles){
    const key=person.slug+':'+t.title;
    all.add(key);
    if(book&&(!t.id||sourceOf(t.id)!==book))continue;
    const refs=baseline.get(key)??new Set<string>();
    baseline.set(key,refs.add(t.id??'people.json'));
  }
  const claims=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
  const observed=new Map<string,string[]>();
  for(const person of graph.entities){
    if(person.kind!=='PERSON')continue;
    for(const f of person.facts){
      if(!['name.laqab','title'].includes(f.predicate))continue;
      for(const ref of f.evidence){
        const e=claims.get(ref);
        if(!e||e.assertion.predicate!=='title'||!('classified' in e.assertion.value))continue;
        if(book&&!e.citations.some(c=>c.unit===e.unit.id&&sourceOf(c.witness.slug)===book))continue;
        const slug=e.assertion.value.classified;
        if(f.value!==(f.predicate==='title'?slug:titles.get(slug)?.name))throw Error('wrong title '+ref);
        const key=JSON.parse(person.id)[1]+':'+slug;
        observed.set(key,[...observed.get(key)??[],ref]);
      }
    }
  }
  const row=(key:string)=>{
    const [person,slug]=key.split(':');
    const evidence=observed.get(key)??[];
    const locations=evidence.map(ref=>{
      const e=claims.get(ref)!;
      return e.unit.id+'#'+e.assertion.id+' · '+e.assertion.status;
    });
    const disputed=evidence.some(ref=>claims.get(ref)!.assertion.status==='DISPUTED');
    const proposed=evidence.some(ref=>claims.get(ref)!.assertion.status==='PROPOSED');
    return {scope:'Titles',logicalKey:key,family:'name.laqab',item:person+' · '+titles.get(slug)!.name,titleSlug:slug,
      source:[...baseline.get(key)??[]].join(', ')||'Research graph',before:!!evidence.length,after:!!evidence.length,
      proposed,disputed,reason:disputed&&proposed?'Sources include proposed and disputed attributions.':disputed?'Disputed attribution. Excluded from identity matching.':proposed?'Proposed attribution in the source data.':evidence.length?'Title attested on the person.':'No matching title on this person.',
      reviewed:evidence.some(ref=>reviewed.has(ref)),locations,evidence,missing:[],context:false,edges:[]};
  };
  return {rows:[...baseline.keys()].map(row),extra:[...observed.keys()].filter(k=>!all.has(k)).map(row)};
}
