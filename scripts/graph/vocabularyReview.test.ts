import { graphGlossary } from '../../shared/graphGlossary';
import { loadGlossary, sourceValues } from '../../src/lib/glossary/registry';
import { expect,it } from 'vitest';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { classifications,classifier } from './extraction/vocabulary';
import type { Graph } from './assembly/records';
import { approveValues,reviewQueue } from './vocabularyReview';

const predicate='event.type';
const definitions={kinds:{PERSON:graphGlossary.kinds.PERSON,EVENT:{types:{MARRIAGE:'زواج'}},PLACE:{types:{}}}};
const values=sourceValues(loadGlossary(),{},()=>definitions);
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
  const approved=approveValues(values,groups,{revision,approve:[{predicate,value:'PLEDGE',label:'بيعة'}]},definitions);
  const next=sourceValues(loadGlossary(),{},()=>approved);
  const replay=classifications(graph,next,input);
  expect(replay.groups.map(g=>g.value)).toEqual(['INJURY']);
  expect([...replay.facts.values()].filter(f=>f.fact.value==='PLEDGE').map(f=>[f.entity,f.fact.evidence]))
    .toEqual(entities.slice(1,3).map(e=>[e.id,e.attestations]));
});

it('rejects stale, repeated and unproposed approvals',()=>{
  const {groups}=classifications(graph,values,rows);
  const {revision}=reviewQueue(groups,values);
  const item={predicate,value:'PLEDGE',label:'بيعة'};
  expect(()=>approveValues(values,groups.slice(1),{revision,approve:[item]},definitions)).toThrow(/stale/);
  for(const approve of [[item,item],[{predicate,value:'UNSEEN'}],[{predicate:'place.type',value:item.value}]])
    expect(()=>approveValues(values,groups,{revision,approve},definitions)).toThrow(/unexpected/);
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
  expect(()=>approveValues(values,groups,{revision:stale.revision,approve:[{predicate,value:'PLEDGE'}]},definitions)).toThrow(/stale/);
});

it('requires an Arabic label before approving new types and preserves existing labels',()=>{
  const current=sourceValues(loadGlossary(),{},()=>graphGlossary);
  const illness={predicate,value:'ILLNESS'};
  const village={predicate:'place.type',value:'قرية'};
  const groups=[illness,village].map(row=>({...row,uses:[]}));
  const {revision}=reviewQueue(groups,current);
  const apply=(approve:unknown[])=>approveValues(current,groups,{revision,approve},graphGlossary);
  expect(current[village.predicate]).not.toContain(village.value);
  expect(()=>apply([village,illness])).toThrow(/Missing Arabic label/);
  expect(()=>apply([{...illness,label:'Illness'}])).toThrow();
  expect(()=>apply([{...village,label:'مدينة'}])).toThrow(/Conflicting Arabic label/);
  const approved=apply([village,{...illness,label:'مرض'}]);
  expect(approved.kinds.EVENT.types.ILLNESS).toBe('مرض');
  expect(approved.kinds.PLACE.types[village.value]).toBe('قرية');
  const replay=sourceValues(loadGlossary(),{},()=>approved);
  for(const row of groups)expect(replay[row.predicate]).toContain(row.value);
  expect(replay.TYPE).toEqual(current.TYPE);
  expect(()=>sourceValues(loadGlossary(),{[predicate]:[]},()=>approved)).toThrow(/graph.json only/);
});

it('promotes the existing graph type when a reading differs in case',()=>{
  const current=sourceValues(loadGlossary(),{},()=>graphGlossary);
  const input=[{...rows[0],value:'miracle'},{...rows[1],value:'MIRACLE'}];
  const {groups}=classifications(graph,current,input);
  const {revision}=reviewQueue(groups,current);
  const apply=(label?:string)=>approveValues(current,groups,{revision,approve:[{predicate,value:'miracle',label}]},graphGlossary);
  expect(()=>apply('علامة')).toThrow(/Conflicting Arabic label/);
  const approved=apply();
  expect(approved.kinds.EVENT.types).toEqual(graphGlossary.kinds.EVENT.types);
  const replay=classifications(graph,sourceValues(loadGlossary(),{},()=>approved),input);
  expect([...replay.facts.values()].map(f=>f.fact.value)).toEqual(['MIRACLE','MIRACLE']);
});
