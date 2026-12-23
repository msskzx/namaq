import { expect,it } from 'vitest';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { plan } from './plan';
import { pendingReadings } from './request';

it('adds a second source without reassigning completed work or hiding stale dependencies outside the request',()=>{
  const predicate = 'CHILD_OF';
  const glossary = loadGlossary();
  const first = {unit:'first',source:'a',witness:'edition',dependencies:[]};
  const second = {unit:'second',source:'b',witness:'other',dependencies:['first']};
  const before = plan(glossary,[first],predicate,'reader');
  const after = plan(glossary,[first,second],predicate,'reader');
  const runs = before.map(job=>({...job,complete:true,outcome:'absent' as const,evidence:[]}));
  const scope = new Set([predicate]);
  const request = pendingReadings(after,runs,new Set(['second']),scope);
  expect(request.pending.map(job=>job.unit)).toEqual(['second']);
  expect(request.outside.complete).toBe(before.length);
  expect(pendingReadings(after,runs,new Set(['first']),scope).pending).toEqual([]);
  const changed = plan(glossary,[{...first,witness:'revised'},second],predicate,'reader');
  const next = pendingReadings(changed,runs,new Set(['second']),scope);
  expect(next.outside.counts.stale).toBe(before.length);
  expect(next.pending[0].id).not.toEqual(request.pending[0].id);
  expect(()=>pendingReadings(after,runs,new Set(['unknown']),scope)).toThrow(/scope/);
});
