import { expect,it } from 'vitest';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { peopleLayer } from '../extraction/people';
import { id } from './compareMain';
import { researchIdentities,reviewedMatches } from './identityMatches';
import reviews from './identityMatches.json';
import type { Graph } from '../assembly/records';

it('credits a legacy ID only through its reviewed biography and flags a separate node for re-review',()=>{
  expect(reviews.length).toBeGreaterThan(0);
  for(const row of reviews){
    const item='person:'+row.legacy,canonicalItem='person:'+row.canonical;
    const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
    expect(reviewedMatches(graph).has(item)).toBe(false);
    graph.entities.push({id:id(canonicalItem),kind:'PERSON',attestations:['unrelated'],facts:[]});
    expect(reviewedMatches(graph).has(item)).toBe(false);
    if(row.kunya){
      const layer=peopleLayer();
      graph.witnesses=layer.witnesses;
      expect(reviewedMatches(graph).has(item)).toBe(false);
      const witness=graph.witnesses!.find(({payload:p})=>'paragraphHash' in p&&p.person===row.canonical&&p.kunya?.name===row.kunya)!;
      graph.entities[0].attestations=[witness.id];
      graph.entities[0].facts=layer.entities.find(e=>e.id===graph.entities[0].id)!.facts;
    }else graph.entities[0].attestations=[JSON.stringify(['assertion',row.unit,'name'])];
    expect(reviewedMatches(graph).get(item)).toMatchObject({
      canonicalItem,identityChange:row.change,replacement:!!row.replacement
    });
    const registry=loadIdentities();
    const {resolve,lookup}=researchIdentities(graph,registry);
    if(row.kunya)expect(lookup(row.kunya).has(row.canonical)).toBe(true);
    expect(resolve(row.legacy)).toBe(row.canonical);
    expect(resolve(row.canonical)).toBe(row.canonical);
    const former=registry.get(row.legacy)!.name;
    expect(lookup(former).has(row.legacy)).toBe(false);
    if(row.replacement){
      expect(registry.has(row.canonical)).toBe(false);
      expect(lookup(former)).toEqual(new Set([row.canonical]));
      const changed=new Map(registry);
      changed.set(row.legacy,{...registry.get(row.legacy)!,name:'اسم مختلف'});
      expect(()=>researchIdentities(graph,changed)).toThrow(/Arabic name differs/);
      const facts=graph.entities[0].facts;
      graph.entities[0].facts=facts.filter(f=>f.predicate!=='NAME'||f.role!=='full');
      expect(reviewedMatches(graph).has(item)).toBe(false);
      graph.entities[0].facts=facts;
    }
    if(!row.kunya)expect(lookup(registry.get(row.canonical)!.name).size).toBe(0);
    for(const [slug,identity] of registry)if(slug!==row.legacy&&identity.name===former)
      expect(resolve(slug)).toBe(slug);
    graph.entities.push({...graph.entities[0],id:id(item)});
    expect(()=>reviewedMatches(graph)).toThrow(/recheck legacy identity/);
  }
});
