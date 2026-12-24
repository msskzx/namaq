import {expect,it} from 'vitest';
import {loadModel} from '../../../src/lib/model/load';
import {inventory} from '../extraction/pages';
import {currentPlan,readingPages} from './plan';
import {confirmedRuns,readingLog} from './coverage';
import {keyOf} from '../../../src/lib/knowledge/evidence';

it('binds a whole reading to all its findings without counting an incomplete page',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(u=>u.assertions.some(a=>a.predicate==='CHILD_OF')&&u.assertions.filter(a=>a.predicate==='CHILD_OF').every(a=>a.status==='PROPOSED'))!;
  const job=currentPlan('CHILD_OF').find(w=>w.unit===file.unit.id)!;
  const claim=file.assertions.find(a=>a.predicate===job.predicate)!;
  file.assertions.push({...claim,id:'extra1'},{...claim,id:'extra2'});
  const evidence=file.assertions.filter(a=>a.predicate===job.predicate).map(a=>keyOf('assertion',job.unit,a.id));
  const {pages}=inventory();
  const keys=new Set(readingPages(folders.find(f=>f.units.includes(file))!,file));
  const intervals=pages.filter(p=>keys.has(p.key)).map(p=>({key:p.key,hash:p.hash,work:job.id,from:0,to:p.length,outcome:'found' as const}));
  const run={...job,evidence,complete:true,outcome:'found' as const};
  expect(()=>readingLog({runs:[run,run],intervals})).toThrow(/duplicate/);
  expect(confirmedRuns([job],{runs:[run],intervals},pages)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals},pages,folders)[0].complete).toBe(true);
  const other=pages.find(p=>!keys.has(p.key))!;
  for (const extra of [{...intervals[0],key:other.key,hash:other.hash,to:other.length},{...intervals[0],hash:'stale'}])
    expect(confirmedRuns([job],{runs:[run],intervals:[...intervals,extra]},pages,folders)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals:[]},pages,folders)[0].complete).toBe(false);
});

it('requires original title evidence even when the shared reading has no direct epithet assertion',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(u=>u.assertions.some(a=>a.predicate==='title')&&
    u.assertions.every(a=>a.predicate!=='name.laqab' && (a.predicate!=='title'||a.status==='PROPOSED')))!;
  const job=currentPlan('name.laqab').find(w=>w.unit===file.unit.id)!;
  const {pages}=inventory();
  const keys=new Set(readingPages(folders.find(f=>f.units.includes(file))!,file));
  const intervals=pages.filter(p=>keys.has(p.key)).map(p=>({key:p.key,hash:p.hash,work:job.id,from:0,to:p.length,outcome:'found' as const}));
  const evidence=file.assertions.filter(a=>a.predicate==='title').map(a=>keyOf('assertion',job.unit,a.id));
  const run={...job,evidence,complete:true,outcome:'found' as const};
  expect(confirmedRuns([job],{runs:[run],intervals},pages,folders)[0].complete).toBe(true);
  const absent={...run,evidence:[],outcome:'absent' as const};
  expect(confirmedRuns([job],{runs:[absent],intervals},pages,folders)[0].complete).toBe(false);
});
