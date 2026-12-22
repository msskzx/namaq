import { expect,it } from 'vitest';
import { loadTitles } from '../../../src/lib/catalog/identity';
import { readingChecklist } from '../../../src/lib/glossary/registry';
import { researchGlossary } from '../extraction/glossary';
import { identityIndex,propertyIndex } from './identity';
import { consolidateTitles } from './laqab';
import { titleCoverage } from '../evaluation/titleCoverage';
import type { Graph } from '../assembly/records';

it('discovers attributed titles and bynames through one property',()=>{
  const glossary=researchGlossary();
  expect(glossary.filter(d=>['TITLE','title'].includes(d.id))).toEqual([]);
  expect(readingChecklist(glossary,'name.laqab').include).toEqual(expect.arrayContaining(['يلقب','ذو النورين']));
});

it('groups repeated attributions per holder, retaining disputed evidence outside identity matching',()=>{
  const [classified,{name}]=[...loadTitles()][0];
  const entities=['first','second','disputed'].map(slug=>({kind:'PERSON',id:JSON.stringify(['PERSON',slug]),
    facts:[{predicate:'title',value:classified}],attestations:[slug]}));
  const evidence=[0,0,1,2].map((n,i)=>({evidence:{id:String(i),subject:{key:entities[n].id},unit:{id:'siyar-entry'},
    assertion:{id:'a'+i,predicate:'title',status:n===2?'DISPUTED':'PROPOSED',value:{classified}},
    citations:[{unit:'other',witness:{slug:'sahih-muslim'}},{unit:'siyar-entry',witness:{slug:'siyar-alam-al-nubala-risalah'}}]}}));
  const graph={entities,evidence} as unknown as Graph;
  consolidateTitles(graph);
  expect(graph.entities[0].facts).toMatchObject([{predicate:'name.laqab',value:name,evidence:['0','1']}]);
  expect(propertyIndex(graph)(name)).toEqual(new Set(entities.map(e=>e.id)));
  expect(identityIndex(graph)(name)).toEqual(new Set(['first','second']));
  expect(titleCoverage(graph,[],'sahih').extra).toEqual([]);
  expect(titleCoverage(graph,[],'siyar').extra.map(r=>r.item)).toEqual(['first','second','disputed'].map(s=>s+' · '+name));
});

it('searches arbitrary properties across kinds without treating a description as a name',()=>{
  const entities=['PERSON','PLACE'].map(kind=>({kind,id:JSON.stringify([kind,'one']),attestations:['source'] as [string],
    facts:[{id:kind,predicate:'description',value:'مَكّة',evidence:['source'] as [string]}]}));
  const lookup=propertyIndex({entities});
  expect(lookup('مكة','description')).toEqual(new Set(entities.map(e=>e.id)));
  expect(lookup('مكة','name.full').size).toBe(0);
  expect(identityIndex({entities})('مكة').size).toBe(0);
});
