import { expect,it } from 'vitest';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { diff } from '../../glossary/diff';
import { plan } from './plan';
import { coverage } from './coverage';

const glossary = loadGlossary();
const units = ['a','b','c'].map(unit=>({unit,source:unit,witness:'w',dependencies:unit==='a'?['b']:[]}));
const work = plan(glossary,units,'CHILD_OF','v1');
it('isolates label edits and invalidates prior negatives on vocabulary changes',()=>{
  const edited = structuredClone(glossary);
  edited.find(d=>d.id==='CHILD_OF')!.label+=' آخر';
  expect(diff(glossary,edited).display).toEqual(['CHILD_OF']);
  expect(plan(edited,units,'CHILD_OF','v1')).toEqual(work);
  const prompt = edited.find(d=>d.kind==='vocabulary' && d.predicate==='CHILD_OF')!;
  if (prompt.kind==='vocabulary') prompt.exclude.push('fixture');
  const next = plan(edited,units,'CHILD_OF','v1');
  const runs = work.map(w=>({...w,outcome:'absent' as const,evidence:[],complete:true}));
  expect(coverage(work,runs).ratio).toBe(1);
  expect(coverage(next,runs).counts.stale).toBe(3);
  expect(coverage([],[]).ratio).toBeNull();
  expect(coverage(work,[]).counts.pending).toBe(3);
});
it('follows dependent units while keeping unrelated IDs stable',()=>{
  const changed = structuredClone(units);
  changed[1].source='identity-correction';
  const next = plan(glossary,changed,'CHILD_OF','v1');
  expect(next.filter((w,i)=>w.id!==work[i].id).map(w=>w.unit)).toEqual(['a','b']);
  changed[2].witness='replacement';
  expect(plan(glossary,changed,'CHILD_OF','v1')[2].id).not.toBe(work[2].id);
  expect(plan(glossary,units,'CHILD_OF','v2').some((w,i)=>w.id===work[i].id)).toBe(false);
});

it('rechecks the changed predicate without invalidating independent answers from the same passage',()=>{
  const base={...units[1],assertions:{NAME:'first'}};
  const edit={...base,assertions:{NAME:'second'}};
  const jobs=(predicate:string,unit:typeof base)=>plan(glossary,[unit],predicate,'v1');
  expect(jobs('NAME',base)).not.toEqual(jobs('NAME',edit));
  expect(jobs('KUNYA',base)).toEqual(jobs('KUNYA',edit));
  expect(jobs('KUNYA',base)).not.toEqual(jobs('KUNYA',{...base,source:'changed passage'}));
});

it('falls back to every input for a job with an unresolved dependency while preserving independent jobs',()=>{
  const partial = structuredClone(units);
  partial[0].dependencies.push('unknown');
  const first = plan(glossary,partial,'CHILD_OF','v1');
  partial[2].source = 'edit';
  expect(plan(glossary,partial,'CHILD_OF','v1').filter((w,i)=>w.id!==first[i].id).map(w=>w.unit)).toEqual(['a','c']);
  const runs = work.map((w,i)=>({...w,outcome:'found' as const,complete:i!==0,evidence:i===1 ? []:['ref']}));
  expect(coverage(work,runs).complete).toBe(1);
});

it('activates a new predicate without changing unrelated work and ignores proposals',async()=>{
  const {mkdtempSync,mkdirSync,writeFileSync,rmSync} = await import('node:fs');
  const {join} = await import('node:path');
  const {tmpdir} = await import('node:os');
  const root = mkdtempSync(join(tmpdir(),'proposal-'));
  try {
    mkdirSync(join(root,'proposals'));
    writeFileSync(join(root,'proposals','candidate.json'),'[{"id":"fixture"}]');
    expect(loadGlossary(root)).toEqual([]);
  } finally {rmSync(root,{recursive:true,force:true});}
  const row = glossary.find(d=>d.id==='CHILD_OF')!;
  const active = [...glossary,{...row,id:'FIXTURE_ONLY'}];
  expect(diff(glossary,active).reading).toEqual(['FIXTURE_ONLY']);
  expect(plan(active,units,'CHILD_OF','v1')).toEqual(work);
  expect(coverage(plan(active,units,'FIXTURE_ONLY','v1'),[]).counts.pending).toBe(3);
});

it('plans reading-only relations and invalidates jobs when their meaning changes', () => {
  for (const row of glossary) {
    if (row.kind !== 'relation' || row.shape !== 'reading') continue;
    const scope = [units[0]];
    const jobs = plan(glossary, scope, row.id, 'v1');
    expect(jobs).toHaveLength(1);
    const changed = glossary.map(d => d === row ? { ...row, definition: 'Changed meaning' } : d);
    expect(plan(changed, scope, row.id, 'v1')[0].id).not.toBe(jobs[0].id);
  }
});

it('invalidates only the readings that use a revised classification list',()=>{
  const before = {'TYPE':['SAHABI']};
  const after = {'TYPE':['SAHABI','SARIYYAH']};
  const jobs = (predicate:string,values:typeof before)=>plan(glossary,units,predicate,'v1',values);
  expect(jobs('TYPE',before)).not.toEqual(jobs('TYPE',after));
  expect(jobs('CHILD_OF',before)).toEqual(jobs('CHILD_OF',after));
});
