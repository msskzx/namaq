import { expect,it } from 'vitest';
import { loadGlossary,readingChecklist } from '../../../src/lib/glossary/registry';
import { diff } from '../../glossary/diff';
import { extractorRevision,plan,readingGuide } from './plan';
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

it('keeps dedicated readings discoverable without offering unsupported unit work',()=>{
  const dedicated = glossary.filter(row=>'shape' in row && row.shape==='reading');
  expect(dedicated.length).toBeGreaterThan(0);
  for (const row of dedicated) {
    expect(readingChecklist(glossary,row.id).target.id).toBe(row.id);
    expect(()=>plan(glossary,units,row.id,'v1')).toThrow();
    expect(()=>readingGuide(glossary,row.id)).toThrow();
  }
});

it('invalidates only the readings that use a revised classification list',()=>{
  const before = {'TYPE':['SAHABI']};
  const after = {'TYPE':['SAHABI','SARIYYAH']};
  const jobs = (predicate:string,values:typeof before)=>plan(glossary,units,predicate,'v1',values);
  expect(jobs('TYPE',before)).not.toEqual(jobs('TYPE',after));
  expect(jobs('CHILD_OF',before)).toEqual(jobs('CHILD_OF',after));
});

it.each([['PARTICIPATED_IN','with'],['ABSENT_FROM','said']])('tracks the meaning of facts used by %s', (predicate,property)=>{
  const changed = structuredClone(glossary);
  const fact = changed.find(d=>d.id===property)!;
  const before = plan(glossary,units,predicate,'v1');
  fact.label+=' آخر';
  expect(plan(changed,units,predicate,'v1')).toEqual(before);
  fact.definition+=' revised';
  expect(plan(changed,units,predicate,'v1')).not.toEqual(before);
  expect(diff(glossary,changed).reading).toContain(predicate);
  expect(plan(changed,units,'CHILD_OF','v1')).toEqual(work);
});

it('expires a reading when report judgment handling changes',()=>{
  const before = extractorRevision(()=> 'original');
  const after = extractorRevision(path=>path==='src/lib/model/reportJudgment.ts' ? 'revised' : 'original');
  expect(plan(glossary,units,'CHILD_OF',before)).not.toEqual(plan(glossary,units,'CHILD_OF',after));
});

it('keeps graph-only changes out of unrelated unit reviews',()=>{
  const changed = structuredClone(glossary);
  for (const [predicate,id] of [['PARTICIPATED_IN','ROLE'],['REVEALED_ABOUT','said'],['NAME','PLACE']]) {
    changed.find(d=>d.id===id)!.definition+=' revised';
    expect(plan(changed,units,predicate,'v1')).toEqual(plan(glossary,units,predicate,'v1'));
  }
  const place = readingChecklist(glossary,'NAME','PLACE');
  const person = readingGuide(glossary,'NAME');
  expect(place.include).toContain('هو موضع');
  expect(person.include).not.toContain('هو موضع');
  expect(person.include).toContain('هو ابن');
  expect(place.include).not.toContain('هو ابن');
});
