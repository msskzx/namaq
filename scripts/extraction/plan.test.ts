import { expect,it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { diff } from '../glossary/diff';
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

it('falls back to the entire scope when a dependency is missing and reports mixed results',()=>{
  const partial = structuredClone(units);
  partial[0].dependencies.push('unknown');
  const first = plan(glossary,partial,'CHILD_OF','v1');
  partial[2].source = 'edit';
  expect(plan(glossary,partial,'CHILD_OF','v1').every((w,i)=>w.id!==first[i].id)).toBe(true);
  const runs = work.map((w,i)=>({...w,outcome:'found' as const,complete:i!==0,evidence:i===1 ? []:['ref']}));
  expect(coverage(work,runs).complete).toBe(1);
});
