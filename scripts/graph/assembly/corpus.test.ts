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
  const files=folders.flatMap(f=>f.units).filter(f=>f.assertions.some(a=>a.predicate.startsWith('event.')));
  const {graph,excluded}=corpus(folders,files);
  const events=files.flatMap(f=>f.assertions.filter(a=>a.predicate.startsWith('event.')).map(a=>[f.unit.id,a.id]));
  const records=graph.evidence.filter(r=>r.evidence.assertion.predicate.startsWith('event.'));
  expect(events.length).toBeGreaterThan(0);
  expect([...records.map(r=>[r.evidence.unit.id,r.evidence.assertion.id]),...excluded
    .filter(r=>events.some(([unit,id])=>unit===r.unit&&id===r.assertion)).map(r=>[r.unit,r.assertion])].sort()).toEqual(events.sort());
  const refs=[...graph.entities.flatMap(e=>e.facts),...graph.relations].flatMap(f=>f.evidence);
  for(const {evidence:e} of records){
    expect(refs.filter(ref=>ref===e.id)).toHaveLength(1);
    expect(e.statements.map(s=>s.statement.id)).toEqual(e.assertion.restsOn);
    expect(e.judgments?.map(s=>s.statement.id)).toEqual(e.assertion.rejectedBy);
    if(e.assertion.predicate==='event.place')expect(e.object?.identification?.place).toBeTruthy();
  }
  verify(graph,graph);
  const heading=records.find(({evidence:{assertion:{value}}})=>'yearFrom' in value && value.yearFrom)!;
  const count=records.find(({evidence:{assertion:{predicate,value}}})=>predicate.startsWith('event.killed.') && 'parsed' in value && value.spans.length>1)!;
  for(const record of [heading,count]){
    const {value}=record.evidence.assertion;
    if(!('parsed' in value))throw Error('expected parsed evidence');
    const span=value.yearFrom??value.spans[0];
    const citation=record.evidence.citations.find(c=>c.selector.id===span)!;
    const original=citation.rendered;
    citation.rendered='غير معلوم';
    expect(()=>eventValue(record.evidence)).toThrow(/event value/);
    record.hash=revision(record.evidence);
    expect(()=>verify(graph,graph)).toThrow(/changed event evidence/);
    citation.rendered=original;
    record.hash=revision(record.evidence);
  }
  const edge=graph.relations.find(r=>r.kind==='event.place')!;
  graph.relations.splice(graph.relations.indexOf(edge),1);
  expect(()=>verify(graph,graph)).toThrow(/missing event projection/);
  graph.relations.push(edge);
  const actual=edge.to;
  edge.to=edge.from;
  expect(()=>verify(graph,graph)).toThrow();
  edge.to=actual;
  edge.kind='FOUGHT_AT';
  expect(()=>verify(graph,graph)).toThrow();
});

it('rejects a dropped battle outcome or altered wording before export',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.assertions.some(a=>a.predicate==='KILLED_IN'))!;
  const {graph}=corpus(folders,[file]);
  verify(graph,graph);
  const edge=graph.relations.find(r=>r.kind==='KILLED_IN')!;
  const [word]=edge.qualifiers;
  word.value='changed';
  expect(()=>verify(graph,graph)).toThrow(/invalid battle projection/);
  graph.relations=graph.relations.filter(r=>r!==edge);
  expect(()=>verify(graph,graph)).toThrow(/missing battle projection/);
});
