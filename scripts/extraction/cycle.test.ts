import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { validated } from '../../src/lib/knowledge/snapshot';
import { peopleFixture } from '../graph/pilot';
import { cycle,restore } from './cycle';
import { plan } from './plan';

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
