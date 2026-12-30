import { expect,it } from 'vitest';
import { progress,inventory } from './pages';

it('counts intervals across shared pages independently of hits and newly arrived pages',()=>{
  const pages = ['a','b','c'].map(key=>({key,hash:'1',length:10}));
  const done = pages.map(p=>({...p,from:0,to:10,outcome:'absent' as const}));
  const partial = [{...done[0],outcome:'found' as const},{...done[1],to:5}];
  expect(progress(pages,partial).read).toBe(1);
  expect(progress(pages,[...partial,{...done[1],from:5},done[2]]).complete).toBe(true);
  expect(progress(pages,[...done,{...done[0],outcome:'ambiguous'}]).complete).toBe(false);
  expect(progress([...pages,{...pages[0],key:'new'}],done).complete).toBe(false);
  expect(progress([{...pages[0],hash:'changed'}],done).read).toBe(0);
  expect(progress([],[]).complete).toBe(false);
});
it('counts extents before considering model coverage',()=>{
  const report = inventory();
  expect(report.missing.length).toBeGreaterThan(0);
  expect(report.unsegmented.length).toBeGreaterThan(0);
  expect(report.unknown.length).toBeGreaterThan(0);
});

it('accepts recorded intervals without assuming any findings',async()=>{
  const {readingLog} = await import('../discovery/coverage');
  const page = {key:'p',hash:'h',length:2};
  const log = readingLog({runs:[],intervals:[{key:'p',hash:'h',from:0,to:2,outcome:'absent'}]});
  expect(progress([page],log.intervals).read).toBe(1);
  expect(()=>readingLog({runs:[],intervals:[{key:'p'}]})).toThrow();
});

it('requires complete work-specific pages and resolvable evidence before recording completed units',async()=>{
  const {confirmedRuns} = await import('../discovery/coverage');
  const {currentPlan,readingPages} = await import('../discovery/plan');
  const {pages} = inventory();
  const job = currentPlan('MARRIED').find(w=>w.unit==='siyar-v6-114-umm-kulthum-bint-ali')!;
  const run = {...job,review:{readers:['a','b'],verifier:'c'},complete:true,outcome:'found' as const,evidence:['missing']};
  const {loadModel} = await import('../../../src/lib/model/load');
  const folder = loadModel('.').find(f=>f.units.some(u=>u.unit.id===job.unit))!;
  const unit = folder.units.find(f=>f.unit.id===job.unit)!;
  const keys = new Set(readingPages(folder,unit));
  const intervals = pages.filter(p=>keys.has(p.key)).map(p=>({
    work:job.id,key:p.key,hash:p.hash,from:0,to:p.length,outcome:'found' as const}));
  expect(confirmedRuns([job],{runs:[run],intervals},pages)[0].complete).toBe(false);
  const evidence = unit.assertions.filter(a=>a.predicate===job.predicate && a.status!=='REJECTED').map(a=>JSON.stringify(['assertion',job.unit,a.id]));
  const runs = [{...run,evidence}];
  expect(confirmedRuns([job],{runs,intervals},pages)[0].complete).toBe(true);
  expect(confirmedRuns([job],{runs,intervals:[]},pages)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[{...run,outcome:'absent',evidence:[]}],intervals:[]},pages)[0].complete).toBe(false);
});
