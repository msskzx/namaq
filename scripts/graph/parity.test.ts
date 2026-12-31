import { consolidateRelations } from './assembly/relations';
import { execFileSync } from 'node:child_process';
import { revision } from '../../src/lib/knowledge/closure';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { canonical, packageGraph, verify, type Writer } from './assembly/package';
import { peopleFixture, checkPilot } from './experiments/pilot';
import { loadModel } from '../../src/lib/model/load';

const graph = peopleFixture(loadModel('.'));
it('rejects lost attribution, reversed passages, stripped diacritics and missing endpoints', () => {
  checkPilot(graph);
  const edited = structuredClone(graph);
  edited.entities.pop();
  expect(() => verify(graph,edited)).toThrow();
  for (const modify of ['status','order','quote']) {
    const changed = structuredClone(graph);
    const claim = changed.evidence[0].evidence;
    if (modify === 'status') claim.assertion.status = 'DISPUTED';
    if (modify === 'order') claim.citations.reverse();
    if (modify === 'quote') claim.citations[0].raw = claim.citations[0].raw.replace(/\p{M}/gu,'');
    expect(() => verify(graph,changed)).toThrow();
  }
  expect(() => canonical({n:NaN})).toThrow();
});
it('stages every writer before switching the single pointer', async () => {
  const root = mkdtempSync(join(tmpdir(),'graph-'));
  const writer:Writer = {
    name:'test', write(dir,header,_build,stream) {
      const data = {...header,entities:[],relations:[],evidence:[]} as typeof graph;
      for (const batch of stream) Object.assign(data,{[batch.kind]:batch.records});
      writeFileSync(join(dir,'records'),canonical(data));
    },
    read(dir) {return JSON.parse(readFileSync(join(dir,'records'),'utf8'));},
  };
  try {
    const build = await packageGraph(root,graph,[writer]);
    expect(await packageGraph(root,graph,[writer])).toBe(build);
    const broken = {...writer,name:'broken',write:()=>{ throw new Error('interrupted'); }};
    await expect(packageGraph(root,graph,[writer,broken])).rejects.toThrow('interrupted');
    expect(readFileSync(join(root,'current'),'utf8')).toBe(build);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

export function stressFixture() {
  const test = structuredClone(graph);
  const first = test.evidence[0].evidence;
  first.statements[0].report.chain = {elements:[{kind:'GAP'},{narrator:'m,1',mode:[],modeKey:''}]};
  test.evidence[0].hash = revision(first);
  const other = structuredClone(first);
  other.id = 'duplicate,"مُحَمَّد"\n|';
  other.assertion.id = 'second';
  other.assertion.status = 'DISPUTED';
  test.evidence.push({evidence:other,hash:revision(other)});
  test.relations=consolidateRelations([...test.relations,{...test.relations[0],id:'parallel',evidence:[other.id]}]);
  const entity = test.entities.find(e=>e.facts.length)!;
  const source = test.evidence.find(r=>r.evidence.id===entity.facts[0].evidence[0])!.evidence;
  for (const year of [60,61]) {
    const claim = structuredClone(source);
    claim.id = 'date-'+year;
    claim.assertion.id = claim.id;
    claim.assertion.predicate = 'DEATH_DATE';
    claim.assertion.role = 'year';
    const quote = claim.statements[0].quotes[0];
    const text = year===60 ? 'سنة ستين' : 'سنة إحدى وستين';
    for (const c of [quote,...claim.citations.filter(c=>c.id===quote.id)]) c.raw = c.rendered = text;
    claim.assertion.value = {parsed:year,spans:[quote.selector.id]};
    test.evidence.push({evidence:claim,hash:revision(claim)});
    entity.facts.push({id:claim.id,predicate:'DEATH_DATE',role:'year',value:year,evidence:[claim.id]});
  }
  return test;
}

it('retains competing dates and multiple accounts and detects changed chain order', () => {
  const stress = stressFixture();
  verify(stress);
  const duplicate=structuredClone(stress);
  duplicate.relations.push(duplicate.relations[0]);
  expect(()=>verify(duplicate)).toThrow(/duplicate/);
  const copy = structuredClone(stress);
  copy.evidence[0].evidence.statements[0].report.chain!.elements.reverse();
  expect(()=>verify(stress,copy)).toThrow();
});

it('refuses changed facts and incomplete review metadata before staging', () => {
  const changed = structuredClone(graph);
  changed.entities.find(e=>e.facts.length)!.facts[0].value = 'wrong';
  expect(()=>verify(changed)).toThrow();
  const forged = {...graph,target:'prod' as const,evidence: graph.evidence.map(r=>{
    const stub = {record:r.evidence.id,revision:r.hash};
    return {...r,publication:stub,review:stub};
  })} as typeof graph;
  expect(()=>verify(forged)).toThrow();
});

import { jsonWriter } from './writers/json';
import { sqliteWriter } from './writers/sqlite';
import { neo4jWriter } from './writers/neo4j';
for (const writer of [jsonWriter,sqliteWriter,neo4jWriter]) {
  it('reads the entire '+writer.name+' package outside the repository', async () => {
    const root = mkdtempSync(join(tmpdir(),'offline-'));
    try {
      for (const fixture of [graph,stressFixture()]) {
        const id = await packageGraph(root,fixture,[writer]);
        const actual = writer.read(join(root,id,writer.name));
        verify(fixture,actual);
        checkPilot(actual);
      }
    } finally { rmSync(root,{recursive:true,force:true}); }
  });
}

it('opens the single SQLite file from a fresh process without the source tree', async ()=>{
  const root = mkdtempSync(join(tmpdir(),'reader-'));
  try {
    const build = await packageGraph(root,graph,[sqliteWriter]);
    const count = execFileSync(process.execPath,['--disable-warning=ExperimentalWarning','-e',`
      const db=new (require('node:sqlite').DatabaseSync)('content.sqlite',{readOnly:true});
      const rows=db.prepare("SELECT p.record FROM entity a JOIN relation r ON r.source=a.id JOIN entity b ON r.target=b.id JOIN citation c ON c.edge=r.id JOIN evidence e ON e.id=c.ref JOIN source_passage p ON p.id=json_extract(e.record,'$.evidence.statements[0].quotes[0]') WHERE r.kind='MARRIED'").all();
      const incoming=db.prepare("SELECT COUNT(*) AS n FROM relation WHERE target=(SELECT id FROM entity WHERE id LIKE '%umm-kulthum%')").get();
      console.log(rows.length,incoming.n,JSON.parse(rows[0].record).page);
      db.close();
    `],{cwd:join(root,build,'sqlite'),encoding:'utf8'});
    expect(count.trim()).toBe('1 1 501');
  } finally {rmSync(root,{recursive:true,force:true});}
});
