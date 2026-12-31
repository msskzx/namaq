import { combine } from './core';
import { eventLinks } from '../extraction/eventLinks';
import { isEventReading } from '../../../src/lib/knowledge/domains/history';
import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { revision } from '../../../src/lib/knowledge/closure';
import { eventValue } from '../../../src/lib/knowledge/domains/history';
import { corpus } from './corpus';
import { verify } from './package';
import { peopleFixture } from '../experiments/pilot';

it('shares people across domains and never adds research witnesses to an empty publication',()=>{
  const folders = loadModel('.');
  const pilot = peopleFixture(folders);
  const unit = pilot.evidence[0].evidence.unit.id;
  const files = [unitLookup(folders)(unit)!.file];
  const result = corpus(folders,files);
  verify(result.graph,result.graph);
  expect(result.graph.relations.some(r=>r.id===pilot.relations[0].id)).toBe(true);
  for (const target of ['preview','prod'] as const) {
    const {graph} = corpus(folders,files,{target,publications:[],reviews:[]});
    expect(graph.entities).toEqual([]);
    expect(graph.witnesses).toBeUndefined();
    expect(graph.evidence).toEqual([]);
  }
});

it('rejects source-only qualifiers and unsupported statuses even with recomputed evidence hashes',()=>{
  const graph = peopleFixture(loadModel('.'));
  verify(graph);
  const [edge] = graph.relations;
  edge.qualifiers.push({id:'old-name',predicate: 'NAME', role: 'full',value:'x',evidence:edge.evidence});
  expect(()=>verify(graph)).toThrow(/Invalid graph qualifier/);
  edge.qualifiers.pop();
  const [record] = graph.evidence;
  Object.assign(record.evidence.assertion,{status:'UNKNOWN'});
  record.hash=revision(record.evidence);
  expect(()=>verify(graph)).toThrow(/unsupported evidence/);
});

it('selects reviewed claims ahead of projection and reconstructs the same snapshot in all formats',async()=>{
  const {mkdtempSync,rmSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const {writers} = await import('../writers');
  const {packageGraph,openPackage} = await import('./package');
  const root = mkdtempSync(join(tmpdir(),'combined-'));
  try {
    const folders = loadModel('.');
    const pilot = peopleFixture(folders);
    const unit = pilot.evidence[0].evidence.unit.id;
    const files = [unitLookup(folders)(unit)!.file];
    const publications = pilot.evidence.map(r=>({id:'test-'+r.evidence.id,record:r.evidence.id,revision:r.hash}));
    const reviews = [{...publications[0],reviewer:'fixture',qualification:'fixture',date:'2026-12-01'}];
    for (const target of ['preview','prod'] as const) {
      const {graph} = corpus(folders,files,{target,publications,reviews});
      expect(graph.evidence.length).toBe(target==='prod'?1:2);
      await packageGraph(root,graph,writers);
      for (const writer of writers) verify(graph,openPackage(root,writer,target).graph);
    }
  } finally {rmSync(root,{recursive:true,force:true});}
});

it('projects every event assertion with its own evidence and keeps judgments separate',()=>{
  const folders=loadModel('.');
  const files=folders.flatMap(f=>f.units).filter(f=>f.assertions.some(a=>isEventReading(a)));
  const {graph,excluded}=corpus(folders,files);
  const events=files.flatMap(f=>f.assertions.filter(a=>isEventReading(a)).map(a=>[f.unit.id,a.id]));
  const records=graph.evidence.filter(r=>isEventReading(r.evidence.assertion));
  expect(events.length).toBeGreaterThan(0);
  expect([...records.map(r=>[r.evidence.unit.id,r.evidence.assertion.id]),...excluded
    .filter(r=>events.some(([unit,id])=>unit===r.unit&&id===r.assertion)).map(r=>[r.unit,r.assertion])].sort()).toEqual(events.sort());
  const refs=[...graph.entities.flatMap(e=>e.facts),...graph.relations].flatMap(f=>f.evidence);
  for(const {evidence:e} of records){
    expect(refs.filter(ref=>ref===e.id)).toHaveLength(1);
    expect(e.statements.map(s=>s.statement.id)).toEqual(e.assertion.restsOn);
    for(const judgment of e.reportJudgments??[]){
      expect(judgment.verdict.statement.id).toBe(judgment.judgment);
      expect(judgment.affected.map(s=>s.statement.id)).toEqual(judgment.matched);
    }
    if(e.assertion.predicate==='HAPPENED_AT')expect(e.object?.identification?.place).toBeTruthy();
  }
  verify(graph);
  const heading=records.find(({evidence:{assertion:{value}}})=>'yearFrom' in value && value.yearFrom)!;
  const count=records.find(({evidence:{assertion:{predicate,value}}})=>predicate==='KILLED_COUNT' && 'parsed' in value && value.spans.length>1)!;
  for(const record of [heading,count]){
    const {value}=record.evidence.assertion;
    if(!('parsed' in value))throw Error('expected parsed evidence');
    const span=value.yearFrom??value.spans[0];
    const citation=record.evidence.citations.find(c=>c.selector.id===span)!;
    const original=citation.rendered;
    citation.rendered='غير معلوم';
    expect(()=>eventValue(record.evidence)).toThrow(/event value/);
    record.hash=revision(record.evidence);
    expect(()=>verify(graph)).toThrow(/changed event evidence/);
    citation.rendered=original;
    record.hash=revision(record.evidence);
  }
  const edge=graph.relations.find(r=>r.kind==='HAPPENED_AT')!;
  graph.relations.splice(graph.relations.indexOf(edge),1);
  expect(()=>verify(graph)).toThrow(/missing event projection/);
  graph.relations.push(edge);
  const actual=edge.target;
  edge.target=edge.source;
  expect(()=>verify(graph)).toThrow();
  edge.target=actual;
  edge.kind='FOUGHT_AT';
  expect(()=>verify(graph)).toThrow();
});

it('rejects a dropped battle outcome or altered wording before export',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.assertions.some(a=>a.predicate==='KILLED_IN'))!;
  const {graph}=corpus(folders,[file]);
  verify(graph);
  const edge=graph.relations.find(r=>r.kind==='KILLED_IN')!;
  const [word]=edge.qualifiers;
  word.value='changed';
  expect(()=>verify(graph)).toThrow(/Invalid graph qualifier/);
  graph.relations=graph.relations.filter(r=>r!==edge);
  expect(()=>verify(graph)).toThrow(/missing tie projection/);
});

it('leads a tie to a place back to the statement that names it, and keeps the word of an origin',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.unit.id==='siyar-v4-76-bilal')!;
  const span='sp_bl_d20';
  file.mentions.push({id:'city',parent:span,exact:'دِمَشْقَ',occurrence:1,role:'REFERENT'});
  file.identifications.push({id:'i_city',mention:'city',place:'damascus',basis:[{span:'sp_bl_auth_d',role:'SAME_WORK_EXPLICIT'}],status:'PROPOSED'});
  const tie={subject:'m_bl_d',restsOn:['st_bl_taymi'],status:'PROPOSED'} as const;
  file.assertions=[
    {...tie,id:'died',restsOn:[...tie.restsOn],predicate:'DIED_AT',value:{object:'city'}},
    {...tie,id:'origin',restsOn:[...tie.restsOn],predicate:'ORIGIN',value:{object:'city',said:span}},
  ];
  const {graph,excluded}=corpus(folders,[file]);
  expect(excluded).toEqual([]);
  verify(graph);
  const [died,origin]=['DIED_AT','ORIGIN'].map(kind=>graph.relations.find(r=>r.kind===kind)!);
  expect(died).toMatchObject({source:'["PERSON","bilal-ibn-rabah"]',target:'["PLACE","damascus"]',qualifiers:[]});
  expect(graph.evidence.find(r=>r.evidence.id===died.evidence[0])!.evidence.statements[0].report.origin).toEqual({mention:'m_bl_taymi'});
  expect(origin.qualifiers.map(q=>[q.predicate,q.value])).toEqual([['said',file.spans.find(s=>s.id===span)!.exact]]);
  origin.qualifiers[0].value='changed';
  expect(()=>verify(graph)).toThrow(/Invalid graph qualifier/);
  graph.relations=graph.relations.filter(r=>r!==origin);
  expect(()=>verify(graph)).toThrow(/place selection mismatch/);
});

it('ties each ayah of a quoted run to its place, all resting on one view',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.unit.id==='siyar-v4-76-bilal')!;
  const span='sp_bl_d20';
  const basis=[{span:'sp_bl_auth_d',role:'SAME_WORK_EXPLICIT' as const}];
  file.mentions.push({id:'city',parent:span,exact:'دِمَشْقَ',occurrence:1,role:'REFERENT'},{id:'ayat',parent:span,exact:'عِشْرِيْنَ',occurrence:1,role:'REFERENT'});
  file.identifications.push({id:'i_city',mention:'city',place:'damascus',basis,status:'PROPOSED'},{id:'i_ayat',mention:'ayat',ayat:'2:285-286',basis,status:'PROPOSED'});
  file.assertions=[{id:'came',subject:'ayat',restsOn:['st_bl_taymi'],status:'PROPOSED',predicate:'REVEALED_AT',value:{object:'city'}}];
  const {graph,excluded}=corpus(folders,[file]);
  expect(excluded).toEqual([]);
  verify(graph);
  const edges=graph.relations.filter(r=>r.kind==='REVEALED_AT');
  expect(edges.map(r=>[r.source,r.target])).toEqual([['["AYAH","2:285"]','["PLACE","damascus"]'],['["AYAH","2:286"]','["PLACE","damascus"]']]);
  expect(new Set(edges.flatMap(r=>r.evidence)).size).toBe(1);
  expect(()=>verify({...graph,relations:graph.relations.filter(r=>r!==edges[1])})).toThrow(/missing ayah tie/);
  expect(()=>verify({...graph,relations:graph.relations.map(r=>r===edges[1]?{...r,target:edges[1].source}:r)})).toThrow(/Invalid or duplicate relation/);
});

it('retains a contrary account and excludes a rejected occurrence regardless of input order',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.assertions.some(a=>a.predicate==='PARTICIPATED_IN'&&a.status==='PROPOSED'))!;
  const original=file.assertions.find(a=>a.predicate==='PARTICIPATED_IN'&&a.status==='PROPOSED')!;
  file.assertions=[{...original,id:'one'},{...original,id:'two'},{...original,id:'three',predicate:'ABSENT_FROM'},
    {...original,id:'four',status:'REJECTED'}];
  const {graph,excluded}=corpus(folders,[file]);
  expect(excluded).toContainEqual(expect.objectContaining({assertion:'four',reason:'REJECTED'}));
  expect(graph.relations.map(r=>[r.kind,r.evidence.map(ref=>JSON.parse(ref)[2])])).toEqual([
    ['ABSENT_FROM',['three']],['PARTICIPATED_IN',['one','two']],
  ]);
  file.assertions.reverse();
  expect(corpus(folders,[file]).graph.relations).toEqual(graph.relations);
});

it('rejects a valid event witness copied onto a marriage while the event still has it',()=>{
  const events=eventLinks();
  const graph=combine(peopleFixture(loadModel('.')),events);
  const marriage=graph.relations.find(r=>r.kind==='MARRIED')!;
  marriage.evidence=[...marriage.evidence,events.relations[0].evidence[0]];
  expect(()=>verify(graph)).toThrow(/event evidence mismatch/);
});
