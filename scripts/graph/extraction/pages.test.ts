import {readFileSync} from 'node:fs';
import { expect,it,vi } from 'vitest';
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

it('keeps an unbounded unit pending even after all cited pages were read',async()=>{
  const {confirmedRuns,readingLog} = await import('../discovery/coverage');
  const {currentPlan,readingPages,readingExtent} = await import('../discovery/plan');
  const {loadModel} = await import('../../../src/lib/model/load');
  const folder = loadModel('.').find(f=>f.units.some(u=>u.spans.length && !u.assertions.some(a=>a.predicate==='MARRIED')))!;
  const unit = folder.units.find(u=>u.spans.length && !u.assertions.some(a=>a.predicate==='MARRIED'))!;
  const coverage = await import('../../../src/lib/model/coverage');
  unit.unit.numbers.printed = '٣';
  const unresolved = vi.spyOn(coverage,'coverageOf').mockReturnValueOnce({
    unit:unit.unit.id,pages:[],segments:[],bounded:false,sentences:0,covered:0,notModeled:[],unresolvedPeople:[],unresolvedEvents:[],outside:[],
  });
  try {
    expect(readingExtent(folder,unit).range).toBe('cited-pages');
  } finally {
    unresolved.mockRestore();
  }
  unit.unit.numbers.printed = '';
  delete unit.unit.bounds;
  const folders = [{...folder,units:[unit]}];
  const [job] = currentPlan('MARRIED',folders);
  expect(job.range).toBe('cited-pages');
  const keys = new Set(readingPages(folder,unit));
  const {pages} = inventory();
  const segment = readingExtent(folder,unit).segments[0];
  const body = readFileSync(segment.key,'utf8');
  const question = (quote:string)=>{
    const issue={page:segment.key,quote,question:'Does the passage support this reading?'};
    const open={...job,review:{readers:['a','b'],verifier:'c',issue},complete:false,outcome:'ambiguous' as const,evidence:[]};
    return confirmedRuns([job],{runs:[open],intervals:[]},pages,folders)[0].outcome;
  };
  expect(question(body.slice(segment.from,segment.to))).toBe('ambiguous');
  expect(question(body)).toBe('failed');
  const intervals = pages.filter(p=>keys.has(p.key)).map(p=>({
    work:job.id,key:p.key,hash:p.hash,from:0,to:p.length,outcome:'absent' as const}));
  const run = {...job,review:{readers:['a','b'],verifier:'c'},complete:true,outcome:'absent' as const,evidence:[]};
  const log = readingLog({runs:[run],intervals});
  expect(confirmedRuns([job],log,pages,folders)[0].complete).toBe(false);
});
