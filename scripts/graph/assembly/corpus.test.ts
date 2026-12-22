import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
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
