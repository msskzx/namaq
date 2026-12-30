import { mkdtempSync,rmSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadLedger } from './coverage';
import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { plan } from './plan';
import { mergeReadings,reviewBases,verifiedEvidence,pendingReadings,requestReadings,updateLedger } from './request';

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

it('imports only confirmed current readings and keeps the other source intact',()=>{
  const jobs = plan(loadGlossary(),['first','second'].map(unit=>({unit,witness:'w',source:unit,dependencies:[]})),'CHILD_OF','reader');
  const [first,second] = jobs.map(job=>({...job,review:{readers:['a','b'],verifier:'c'},outcome:'absent' as const,complete:true,evidence:[]}));
  const saved = {runs:[first],intervals:[]};
  const update = {runs:[second],intervals:[]};
  const bases=reviewBases({runs:[],intervals:[]},jobs);
  expect(mergeReadings(saved,update,[second],[second],bases).runs).toEqual([first,second]);
  expect(()=>mergeReadings(saved,update,[first],[second],bases)).toThrow(/scope/);
  expect(()=>mergeReadings(saved,update,[second],[{...second,complete:false}],bases)).toThrow(/incomplete/);
});

it('offers shared event readings in history without leaking dedicated, person-only or graph-only predicates',()=>{
  const report = requestReadings({domain:'history'});
  if (!('guides' in report)) throw Error('Expected reading guides');
  const owners = report.guides.find(g=>g.target.id==='TYPE')!.owners!;
  expect(owners.EVENT.values).toContain('SARIYYAH');
  expect(owners.EVENT.values).not.toContain('SAHABI');
  expect(owners.PERSON.values).toContain('SAHABI');
  expect(owners).not.toHaveProperty('PLACE');
  const predicates = new Set(report.pending.map(job=>job.predicate));
  expect(predicates.has('TYPE')).toBe(true);
  expect(predicates.has('NAME')).toBe(false);
  expect(predicates.has('KUNYA')).toBe(false);
  expect(predicates.has('DURATION')).toBe(false);
  expect(predicates.has('LATITUDE')).toBe(false);
  for (const guide of report.guides) {
    expect(guide.unit.source.length).toBeGreaterThan(0);
  }
});

it('refuses explicit unit requests for dedicated readings before accepting an absence',()=>{
  expect(()=>requestReadings({predicate:'SAID',plan:true})).toThrow(/scope/);
});

it('prevents overlapping saves from losing another review and allows retry after failure',()=>{
  const dir = mkdtempSync(join(tmpdir(),'namaq-readings-'));
  try {
    const path = join(dir,'ledger.json');
    writeFileSync(path,JSON.stringify({runs:[],intervals:[]}));
    const jobs = plan(loadGlossary(),['first','second'].map(unit=>({unit,witness:'w',source:unit,dependencies:[]})),'CHILD_OF','reader');
    const [first,second] = jobs.map(job=>({...job,review:{readers:['a','b'],verifier:'c'},outcome:'absent' as const,complete:true,evidence:[]}));
    const retry = ()=>updateLedger(path,saved=>({...saved,runs:[...saved.runs,second]}));
    updateLedger(path,saved=>{
      expect(retry).toThrow(/save in progress/);
      return {...saved,runs:[...saved.runs,first]};
    });
    expect(()=>updateLedger(path,()=>{throw Error('invalid review');})).toThrow('invalid review');
    retry();
    expect(loadLedger(path).runs).toEqual([first,second]);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});

it('keeps the saved review as the base of a fresh pass with an empty planning ledger',()=>{
  const saved=loadLedger();
  const {unit,predicate}=saved.runs.find(r=>r.complete)!;
  const dir=mkdtempSync(join(tmpdir(),'fresh-reading-'));
  try {
    const ledger=join(dir,'empty.json');
    writeFileSync(ledger,JSON.stringify({runs:[],intervals:[]}));
    const result=requestReadings({unit,predicate,ledger,plan:true});
    if(!('pending' in result)) throw Error('Expected pending work');
    expect(result.pending[0].base).toBe(reviewBases(saved).get(JSON.stringify([unit,predicate])));
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});

it('requires ledger evidence even for unchanged checked readings',()=>{
  const folders=loadModel('.');
  const saved=loadLedger();
  expect(()=>verifiedEvidence(saved,folders)).not.toThrow();
  saved.runs.find(run=>run.evidence.length)!.evidence.pop();
  expect(()=>verifiedEvidence(saved,folders)).toThrow(/Missing verified extraction/);
});
