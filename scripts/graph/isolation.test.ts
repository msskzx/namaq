import { consolidateRelations } from './assembly/relations';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { validated } from '../../src/lib/knowledge/snapshot';
import { select } from '../../src/lib/knowledge/publication';
import { peopleRecords } from '../../src/lib/knowledge/domains/people';
import { peopleFixture } from './experiments/pilot';
import { writers } from './writers';
import { openPackage, packageGraph, verify, type Graph } from './assembly/package';

it('keeps one validated snapshot through delayed writes, failure, and mixed evidence files',async()=>{
  const graph = await validated(peopleFixture);
  const claims = graph.evidence.map(r=>r.evidence);
  const publications = graph.evidence.map(({evidence,hash})=>({id:'published-'+evidence.id,record:evidence.id,revision:hash}));
  const reviews = publications.map((p,i)=>({...p,revision:i ? 'expired':p.revision,reviewer:'fixture',qualification:'fixture',date:'2026-12-01'}));
  const root = mkdtempSync(join(tmpdir(),'selection-'));
  const project = (target:'preview'|'prod'):Graph=>{
    const {selected} = select(claims,{target,publications,reviews});
    const people=peopleRecords(selected);
    return {...graph,target,...people,relations:consolidateRelations(people.relations)};
  };
  try {
    const preview = project('preview');
    const prod = project('prod');
    expect(preview.evidence).toHaveLength(2);
    expect(prod.evidence).toHaveLength(1);
    const before = await packageGraph(root,preview,writers);
    const broken = {...writers[2],async write(){await Promise.resolve();throw new Error('last writer failed');}};
    await expect(packageGraph(root,prod,[writers[0],writers[1],broken])).rejects.toThrow('last writer failed');
    expect(readFileSync(join(root,'current'),'utf8')).toBe(before);
    for (const writer of writers) verify(preview,openPackage(root,writer,'preview').graph);
    const after = await packageGraph(root,prod,writers);
    for (const writer of writers) {
      const result = openPackage(root,writer,'prod');
      verify(prod,result.graph);
      expect(result.build).toBe(after);
      expect(JSON.stringify(result.graph)).not.toContain(claims[1].assertion.id);
      expect(()=>openPackage(root,writer,'preview')).toThrow();
    }
    copyFileSync(join(root,before,'neo4j/evidence.csv'),join(root,after,'neo4j/evidence.csv'));
    expect(()=>openPackage(root,writers[0],'prod')).toThrow(/artifact/);
  } finally {rmSync(root,{recursive:true,force:true});}
});

it('checks each embedded build ID and crosses the 128-record batch boundary',async()=>{
  const graph = await validated(peopleFixture);
  const root = mkdtempSync(join(tmpdir(),'boundary-'));
  try {
    const {revision} = await import('../../src/lib/knowledge/closure');
    for (let i=0;i<128;i++) {
      const claim = structuredClone(graph.evidence[0].evidence);
      claim.id += '-'+i;
      claim.assertion.id += '-'+i;
      graph.evidence.push({evidence:claim,hash:revision(claim)});
      graph.relations.push({...graph.relations[0],id:'parallel-'+i,evidence:[claim.id]});
    }
    graph.relations=consolidateRelations(graph.relations);
    const build = await packageGraph(root,graph,writers);
    for (const writer of writers) {
      expect(()=>writer.read(join(root,build,writer.name),'0'.repeat(64))).toThrow(/build mismatch/);
      verify(graph,openPackage(root,writer,'research').graph);
    }
  } finally {rmSync(root,{recursive:true,force:true});}
});

it('freezes the snapshot before yielding to the first writer',async()=>{
  const graph = peopleFixture((await import('../../src/lib/model/load')).loadModel('.'));
  const expected = structuredClone(graph);
  const root = mkdtempSync(join(tmpdir(),'delayed-'));
  try {
    const writer:typeof writers[number] = {...writers[0],async write(...args){
      await Promise.resolve();
      graph.entities[0].kind = 'changed';
      return writers[0].write(...args);
    }};
    await packageGraph(root,graph,[writer]);
    verify(expected,openPackage(root,writer,'research').graph);
  } finally {rmSync(root,{recursive:true,force:true});}
});
