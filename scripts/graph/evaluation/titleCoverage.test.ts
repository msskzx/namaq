import { expect,it } from 'vitest';
import { loadTitles } from '../../../src/lib/catalog/identity';
import { loadModel } from '../../../src/lib/model/load';
import { peopleFixture } from '../experiments/pilot';
import { markOtherSources } from './coverage';
import { titleCoverage } from './titleCoverage';

it('counts each holder once and keeps another book’s title out of additions',()=>{
  const graph=peopleFixture(loadModel('.'));
  const [title,{name}]=[...loadTitles()][0];
  const person=graph.entities[0],slug=JSON.parse(person.id)[1];
  const [first,second]=graph.evidence.map(r=>r.evidence);
  for(const e of [first,second]){
    e.assertion.predicate='title';
    e.assertion.value={classified:title,spans:['name']};
  }
  first.assertion.status='PROPOSED';
  second.assertion.status='DISPUTED';
  person.facts=[{id:'title',predicate:'title',value:title,evidence:[first.id,second.id]}];
  const titles=['hadith:muslim:1','hadith:bukhari:2'].map(id=>({title,name,id,text:name,refs:[],by:[]}));
  const people=[{slug,titles}];
  const full=titleCoverage(graph,people);
  expect(full.rows).toMatchObject([{after:true,proposed:true,disputed:true,source:titles.map(t=>t.id).join(', ')}]);
  expect(titleCoverage(graph,people,'siyar')).toEqual({rows:[],extra:[]});
  const scoped=titleCoverage(graph,people,'sahih');
  markOtherSources(scoped.rows,full.rows);
  expect(scoped.rows).toMatchObject([{after:false,elsewhere:full.rows[0].locations}]);
});
