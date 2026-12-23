import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it } from 'vitest';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { validated } from '../../../src/lib/knowledge/snapshot';
import { peopleFixture } from '../experiments/pilot';
import { cycle,restore } from './cycle';
import { plan } from '../discovery/plan';

it('resumes a vocabulary edit on copies, skips replay and restores the prior selection',async()=>{
  const root = mkdtempSync(join(tmpdir(),'cycle-'));
  try {
    const graph = await validated(peopleFixture);
    const entries = loadGlossary();
    const scope = [{unit:graph.evidence[0].evidence.unit.id,source:'fixture',witness:'page',dependencies:[]}];
    const work = ()=>['MARRIED','name.full'].flatMap(p=>plan(entries,scope,p,'fixture'));
    const run = (dir:string,fail=false)=>cycle(dir,entries,work(),graph,w=>{
      if (fail) throw new Error('interrupt');
      return {outcome:'found',complete:true,evidence:graph.evidence.filter(r=>r.evidence.assertion.predicate===w.predicate).map(r=>r.evidence.id)};
    });
    const first = await run(root);
    const limited = entries.map(d => d.id==='CHILD_OF' && d.kind==='relation' ? {...d,shape:'reading' as const} : d);
    const manual = plan(limited,scope,'CHILD_OF','fixture');
    await expect(cycle(root,limited,manual,graph,()=>{throw new Error('unexpected read');})).rejects.toThrow('unsupported assertion work');
    const reading = entries.map(d => d.id==='MARRIED' && d.kind==='relation' ? {...d,shape:'reading' as const} : d);
    await expect(cycle(root,reading,[],graph,()=>{throw new Error('unexpected read');})).rejects.toThrow('inactive predicate');
    const missing = plan(entries,[{...scope[0],unit:'missing'}],'CHILD_OF','fixture');
    await expect(cycle(root,entries,missing,graph,()=>({outcome:'absent',complete:true,evidence:[]}))).rejects.toThrow();
    const partial = {...graph,evidence:[],entities:[],relations:[]};
    await expect(cycle(root,entries,work(),partial,()=>({outcome:'absent',complete:true,evidence:[]}))).rejects.toThrow();
    const resumed = join(root,'partial');
    await expect(cycle(resumed,entries,work(),graph,w=>{
      if (w.predicate==='name.full') throw new Error('interrupt');
      return {outcome:'found',complete:true,evidence:[graph.evidence[0].evidence.id]};
    })).rejects.toThrow('interrupt');
    expect((await run(resumed)).scheduled).toEqual(['name.full']);
    const changed = entries.find(d=>d.id==='MARRIED')!;
    changed.definition+=' Fixture refinement';
    await expect(run(root,true)).rejects.toThrow('interrupt');
    const next = await run(root);
    expect(next.scheduled).toEqual(['MARRIED']);
    expect((await run(root)).scheduled).toEqual([]);
    expect((await run(join(root,'clean'))).id).toBe(next.id);
    expect(restore(root,first.id).glossary).not.toEqual(entries);
  } finally { rmSync(root,{recursive:true,force:true}); }
},30000);

it('activates a withheld definition on a copy and withdraws it without deleting the prior snapshot',async()=>{
  const root = mkdtempSync(join(tmpdir(),'activation-'));
  try {
    const graph = await validated(peopleFixture);
    const entries = loadGlossary();
    const inactive = entries.filter(e=>e.id!=='MARRIED' && !(e.kind==='vocabulary' && e.predicate==='MARRIED'));
    const scope = [{unit:graph.evidence[0].evidence.unit.id,source:'fixture',witness:'page',dependencies:[]}];
    const {peopleRecords} = await import('../../../src/lib/knowledge/domains/people');
    const {openPackage} = await import('./package');
    const {writers} = await import('../writers');
    const {coverage} = await import('../discovery/coverage');
    const copy = {...graph,...peopleRecords(graph.evidence.slice(1))};
    const run = (active:boolean)=>{
      const glossary = active ? entries:inactive;
      const work = (active?['name.full','MARRIED']:['name.full']).flatMap(p=>plan(glossary,scope,p,'fixture'));
      return cycle(root,glossary,work,active?graph:copy,w=>({outcome:'found',complete:true,
        evidence:graph.evidence.filter(r=>r.evidence.assertion.predicate===w.predicate).map(r=>r.evidence.id)}));
    };
    const prior = await run(false);
    expect(coverage(plan(entries,scope,'MARRIED','fixture'),restore(root,prior.id).runs).counts.pending).toBe(1);
    const earlier = structuredClone(entries);
    earlier.find(d=>d.id==='MARRIED')!.definition+=' Previous reading scope';
    const [old] = plan(earlier,scope,'MARRIED','fixture');
    expect(coverage(plan(entries,scope,'MARRIED','fixture'),[{...old,outcome:'absent',complete:true,evidence:[]}]).counts.stale).toBe(1);
    const activated = await run(true);
    expect(activated.scheduled).toEqual(['MARRIED']);
    expect((await run(true)).scheduled).toEqual([]);
    const restored = await run(false);
    expect(restored.id).toBe(prior.id);
    expect(restored.withdrawn).toEqual([graph.relations[0].id]);
    const active = restore(root,activated.id);
    for (const writer of writers) {
      const actual = openPackage(join(root,active.directory),writer,'research').graph;
      expect(actual.relations.map(r=>r.kind)).toEqual(['MARRIED']);
      expect(actual.evidence.find(r=>r.evidence.id===actual.relations[0].evidence[0])?.evidence.statements[0].quotes[0].page).toBe('501');
    }
    expect(graph.relations).toHaveLength(1);
  } finally {rmSync(root,{recursive:true,force:true});}
},30000);
