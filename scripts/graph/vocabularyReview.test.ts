import { graphGlossary } from '../../shared/graphGlossary';
import { loadGlossary, sourceValues } from '../../src/lib/glossary/registry';
import { expect,it } from 'vitest';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { classifications,classifier } from './extraction/vocabulary';
import type { Graph } from './assembly/records';
import { approveValues,reviewQueue } from './vocabularyReview';

const predicate='event.type';
const values={[predicate]:['MARRIAGE'],'place.type':[]};
const rows=['MARRIAGE','PLEDGE',' pledge ','INJURY'].map((value,i)=>({
  event:String(i),report:['HADITH','bukhari',String(i+1)],predicate,value,quote:'passage '+i,
}));
const witnesses=rows.map(({event,report,quote})=>{
  const id=keyOf('CATALOG_STORY',keyOf('EVENT',event),keyOf(...report));
  return {id:keyOf('canonical',id),payload:{id,origin:'catalog',name:event,quote}};
});
const entities=rows.map(({event},i)=>({id:keyOf('EVENT',event),facts:[],attestations:[witnesses[i].id]}));
const graph={entities,witnesses} as unknown as Graph;

it('replays every saved use of an approved term with its own report and leaves other suggestions pending',()=>{
  const input=[...rows,rows[1]];
  const {facts,groups}=classifications(graph,values,input);
  expect([...facts.values()].map(f=>f.fact.value)).toEqual(['MARRIAGE']);
  expect(groups.map(g=>[g.value,g.uses.length])).toEqual([['PLEDGE',2],['INJURY',1]]);
  const {revision}=reviewQueue(groups,values);
  const next=approveValues(values,groups,{revision,approve:[{predicate,value:'PLEDGE'}]});
  const replay=classifications(graph,next,input);
  expect(replay.groups.map(g=>g.value)).toEqual(['INJURY']);
  expect([...replay.facts.values()].filter(f=>f.fact.value==='PLEDGE').map(f=>[f.entity,f.fact.evidence]))
    .toEqual(entities.slice(1,3).map(e=>[e.id,e.attestations]));
});

it('rejects stale, repeated and unproposed approvals',()=>{
  const {groups}=classifications(graph,values,rows);
  const {revision}=reviewQueue(groups,values);
  const item={predicate,value:'PLEDGE'};
  expect(()=>approveValues(values,groups.slice(1),{revision,approve:[item]})).toThrow(/stale/);
  for(const approve of [[item,item],[{predicate,value:'UNSEEN'}],[{predicate:'place.type',value:item.value}]])
    expect(()=>approveValues(values,groups,{revision,approve})).toThrow(/unexpected/);
});

it('requires a cited passage attached to the right event and excludes fallback values',()=>{
  for(const change of [{quote:'absent'},{event:'2'},{predicate:'place.type'},{value:'other'}])
    expect(()=>classifications(graph,values,[{...rows[0],...change}])).toThrow();
  expect(()=>classifications({...graph,entities:[]},values,rows)).toThrow(/unverified/);
});

it('keeps the same proposed label separate across controlled properties',()=>{
  const {resolve,pending}=classifier(values);
  const use={ref:'r',name:'n',citation:'c',quote:'q'};
  for(const [property,kind] of [['place.type','PLACE'],[predicate,'EVENT']])
    expect(resolve(property,'NEW',{...use,entity:keyOf(kind,'one')})).toBeUndefined();
  expect([...pending.values()].map(g=>g.predicate)).toEqual(['place.type',predicate]);
});

it('retains the source of a matching expedition classification on the narrower event kind',()=>{
  const event=graph.entities[0];
  const kind={id:'kind',predicate:'event.kind',value:'GHAZWAH',evidence:['assertion'] as const};
  const input={...graph,entities:[{...event,facts:[kind]}]};
  const terms={...values,[predicate]:['GHAZWAH','MARRIAGE']};
  const {facts}=classifications(input,terms,[{...rows[0],value:'GHAZWAH'},rows[0]]);
  expect(facts.get(kind.id)?.fact.evidence).toEqual(['assertion',witnesses[0].id]);
  expect([...facts.values()].map(r=>r.fact.predicate)).toEqual(['event.kind','event.type']);
});

it('rejects unknown, non-classified and duplicate controlled values before a reading',()=>{
  expect(()=>classifier({MISSING:['test']})).toThrow(/uncontrolled/);
  expect(()=>classifier({'name.full':['test']})).toThrow(/uncontrolled/);
  expect(()=>classifier({'event.type':['PLEDGE',' pledge ']})).toThrow(/duplicate/);
  expect(()=>classifier({'place.type':['أرض','ا\u0654رض']})).toThrow(/duplicate/);
  expect(()=>classifier({'event.type':['OTHER']})).toThrow();
});

it('binds approvals to the property revision while allowing label corrections',()=>{
  const {groups}=classifications(graph,values,rows);
  const entries=loadGlossary();
  const property=entries.find(d=>d.id===predicate)!;
  const {revision}=reviewQueue(groups,values,entries);
  property.label+=' آخر';
  expect(reviewQueue(groups,values,entries).revision).toBe(revision);
  property.revision++;
  const stale=reviewQueue(groups,values,entries);
  expect(()=>approveValues(values,groups,{revision:stale.revision,approve:[{predicate,value:'PLEDGE'}]})).toThrow(/stale/);
});

it('keeps derived person types out of the approved vocabulary file',()=>{
  const entries=loadGlossary();
  const current=sourceValues(entries,values,()=>graphGlossary);
  const {groups}=classifications(graph,current,rows);
  const {revision}=reviewQueue(groups,current);
  const saved=approveValues(current,groups,{revision,approve:[{predicate,value:'PLEDGE'}]});
  expect(saved).not.toHaveProperty('TYPE');
  expect(sourceValues(entries,saved,()=>graphGlossary)).toEqual({...current,[predicate]:['MARRIAGE','PLEDGE']});
});
