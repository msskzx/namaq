import { mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { graphGlossary } from '../../shared/graphGlossary';
import { loadGlossary, sourceValues } from '../../src/lib/glossary/registry';
import { expect,it } from 'vitest';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { classifications,classifier } from './extraction/vocabulary';
import { canonical,digest,type Graph } from './assembly/records';
import { revision } from '../../src/lib/knowledge/closure';
import { loadModel } from '../../src/lib/model/load';
import { peopleFixture } from './experiments/pilot';
import { approveValues,checkReplay,reviewQueue,withRollback } from './vocabularyReview';

const predicate='event.type';
const definitions={source:graphGlossary.source,kinds:{PERSON:graphGlossary.kinds.PERSON,EVENT:{types:{MARRIAGE:'زواج'}},PLACE:{types:{}}}};
const values=sourceValues(loadGlossary(),{},()=>definitions);
const rows=['MARRIAGE','PLEDGE',' pledge ','INJURY'].map((value,i)=>({
  event:String(i),report:['HADITH','bukhari',String(i+1)],predicate,value,quote:'غَزْوَةٌ passage '+i,
}));
const witnesses=rows.map(({event,report,quote})=>{
  const id=keyOf('CATALOG_STORY',keyOf('EVENT',event),keyOf(...report));
  const payload={id,origin:'catalog',name:event,quote};
  return {id:keyOf('canonical',id),payload,hash:digest(canonical(payload))};
});
const entities=rows.map(({event},i)=>({id:keyOf('EVENT',event),facts:[],attestations:[witnesses[i].id]}));
const graph={entities,witnesses,evidence:[]} as unknown as Graph;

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

it('keeps action evidence separate when the expedition has the same value',()=>{
  const event=graph.entities[0];
  const kind={id:'kind',predicate:'TYPE',role:'expedition',value:'GHAZWAH',evidence:['assertion'] as const};
  const input={...graph,entities:[{...event,facts:[kind]}]};
  const terms={...values,[predicate]:['GHAZWAH','MARRIAGE']};
  const action={...rows[0],value:'GHAZWAH'};
  const expedition={...action,predicate:'event.kind'};
  const {facts}=classifications(input,terms,[action,expedition]);
  expect(facts.get(kind.id)?.fact.evidence).toEqual(['assertion',witnesses[0].id]);
  expect([...facts.values()].map(r=>r.fact)).toContainEqual(expect.objectContaining({
    predicate:'TYPE',role:'action',value:action.value,evidence:[witnesses[0].id],
  }));
  expect(()=>classifications(input,terms,[{...expedition,value:'SARIYYAH'}])).toThrow(/سرية/);
  expect(()=>classifications(input,terms,[{...expedition,quote:'passage 0'}])).toThrow(/غزوة/);
  expect(()=>classifications(input,terms,[{...expedition,value:'MARRIAGE'}])).toThrow(/Unknown expedition/);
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

const pendingTypes={source:graphGlossary.source,kinds:{PERSON:graphGlossary.kinds.PERSON,
  EVENT:{types:{MIRACLE:'معجزة'},graphOnly:['MIRACLE']},
  PLACE:{types:{'قرية':'قرية'},graphOnly:['قرية']}}};
const current=sourceValues(loadGlossary(),{},()=>pendingTypes);

it('requires an Arabic label before approving new types and preserves existing labels',()=>{
  const illness={predicate,value:'ILLNESS'};
  const village={predicate:'place.type',value:'قرية'};
  const groups=[illness,village].map(row=>({...row,uses:[]}));
  const {revision}=reviewQueue(groups,current,loadGlossary(),pendingTypes);
  const apply=(approve:unknown[])=>approveValues(current,groups,{revision,approve},pendingTypes);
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
  const input=[{...rows[0],value:'miracle'},{...rows[1],value:'MIRACLE'}];
  const {groups}=classifications(graph,current,input);
  const {revision}=reviewQueue(groups,current,loadGlossary(),pendingTypes);
  const apply=(label?:string)=>approveValues(current,groups,{revision,approve:[{predicate,value:'miracle',label}]},pendingTypes);
  expect(()=>apply('علامة')).toThrow(/Conflicting Arabic label/);
  const approved=apply();
  expect(approved.kinds.EVENT.types).toEqual(pendingTypes.kinds.EVENT.types);
  const replay=classifications(graph,sourceValues(loadGlossary(),{},()=>approved),input);
  expect([...replay.facts.values()].map(f=>f.fact.value)).toEqual(['MIRACLE','MIRACLE']);
});

it('expires a review if the pending Arabic label or canonical type changes',()=>{
  const item={predicate,value:'miracle'};
  const groups=[{...item,uses:[]}];
  const {revision}=reviewQueue(groups,current,loadGlossary(),pendingTypes);
  const apply=(types:Record<string,string>,term:string)=>approveValues(current,groups,
    {revision,approve:[item]},{...pendingTypes,kinds:{...pendingTypes.kinds,EVENT:{types,graphOnly:[term]}}});
  expect(()=>apply({MIRACLE:'علامة'},'MIRACLE')).toThrow(/stale/);
  expect(()=>apply({miracle:'معجزة'},'miracle')).toThrow(/stale/);
});

it('checks every replayed citation and keeps the earlier evidence',()=>{
  const {groups}=classifications(graph,values,rows);
  const [group]=groups;
  const before={...graph,relations:[]};
  const after=structuredClone(before);
  const replay=classifications(graph,{...values,[predicate]:[...values[predicate],group.value]},rows);
  for(const {entity,fact} of replay.facts.values()){
    const node=after.entities.find(e=>e.id===entity)!;
    node.facts.push(fact);
  }
  checkReplay(before,after,[group]);
  const wrongRole=structuredClone(after);
  wrongRole.entities[1].facts[0].role='expedition';
  expect(()=>checkReplay(before,wrongRole,[group])).toThrow(/Missing approved reading/);
  const changed=structuredClone(after);
  changed.entities[1].facts[0].evidence=[witnesses[0].id];
  expect(()=>checkReplay(before,changed,[group])).toThrow(/Missing approved reading/);
  expect(()=>checkReplay(after,changed,[])).toThrow(/Lost fact or evidence/);
});

it('rejects changed or missing source evidence even when every fact and relation keeps its references',()=>{
  const before=peopleFixture(loadModel('.'));
  const after=structuredClone(before);
  const row=after.evidence[0];
  row.evidence.statements[0].quotes[0].raw+=' تغير';
  row.hash=revision(row.evidence);
  expect(()=>checkReplay(before,after,[])).toThrow(/Changed or missing evidence/);
  after.evidence.shift();
  expect(()=>checkReplay(before,after,[])).toThrow(/Changed or missing evidence/);
});

it('accepts an approved place type only as a place classification',()=>{
  const entity=keyOf('PLACE','village');
  const use={entity,ref:'r',name:'n',citation:'c',quote:'q'};
  const group={predicate:'place.type',value:'قرية',uses:[use]};
  const witness=(rules:string,passage=use.quote)=>{
    const payload={id:'v',place:entity,source:'s',citation:use.citation,basis:use.name,passage,reused:true,rules};
    return {id:use.ref,payload,hash:digest(canonical(payload))};
  };
  const before:Graph={...graph,witnesses:[witness('old')],relations:[],entities:[{id:entity,kind:'PLACE',facts:[],attestations:[use.ref]}]};
  const after=structuredClone(before);
  const fact={id:'f',predicate:'TYPE',role:'place',value:group.value,evidence:[use.ref] as const};
  after.entities[0].facts.push(fact);
  after.witnesses=[witness('new')];
  checkReplay(before,after,[group]);
  expect(()=>checkReplay(before,after,[])).toThrow(/Changed or missing witness/);
  for(const changed of [[],[witness('new','other')]]){
    expect(()=>checkReplay(before,{...after,witnesses:changed},[group])).toThrow(/Changed or missing witness/);
  }
  fact.role='action';
  expect(()=>checkReplay(before,after,[group])).toThrow(/Missing approved reading/);
});

it('rejects changed qualifiers and missing citations under an unchanged relation ID',()=>{
  const before:Graph={...graph,relations:[{
    id:'edge',kind:'PARTICIPATED_IN',from:'person',to:'event',evidence:['a','b'],
    qualifiers:[{id:'role',predicate:'role',value:'leader',evidence:['a']}],
  }]};
  const after=structuredClone(before);
  const edge=after.relations[0];
  edge.evidence=['a'];
  expect(()=>checkReplay(before,after,[])).toThrow(/Lost relation/);
  edge.evidence=['a','b','c'];
  checkReplay(before,after,[]);
  edge.qualifiers[0].value='other';
  expect(()=>checkReplay(before,after,[])).toThrow(/Lost fact/);
});

it('restores the glossary, generated files and build pointer on a failed replay',()=>{
  const dir=mkdtempSync(join(tmpdir(),'namaq-approval-'));
  try{
    const files=['graph.json','generated.ts','graphGlossary.ts','current'].map(file=>join(dir,file));
    for(const file of files)writeFileSync(file,file);
    expect(()=>withRollback(files,()=>{
      for(const file of files)writeFileSync(file,'updated');
      throw Error('missing citation');
    })).toThrow(/missing citation/);
    for(const file of files)expect(readFileSync(file,'utf8')).toBe(file);
    expect(()=>withRollback(files,()=>{
      rmSync(files[0]);
      mkdirSync(files[0]);
      writeFileSync(files[3],'updated');
      throw Error('failed build');
    })).toThrow(AggregateError);
    expect(readFileSync(files[3],'utf8')).toBe(files[3]);
  }finally{
    rmSync(dir,{recursive:true,force:true});
  }
});

it('expires an exported approval when the reviewed type maps to a different graph predicate or role',()=>{
  const item={predicate:'place.type',value:'قرية'};
  const groups=[{...item,uses:[]}];
  const {revision}=reviewQueue(groups,current,loadGlossary(),pendingTypes);
  for(const mapping of [{predicate:'TYPE',role:'action'},{predicate:'NAME',role:'place'}]){
    const changed={...pendingTypes,source:{...pendingTypes.source,'place.type':mapping}};
    expect(()=>approveValues(current,groups,{revision,approve:[item]},changed)).toThrow(/stale/);
  }
});
