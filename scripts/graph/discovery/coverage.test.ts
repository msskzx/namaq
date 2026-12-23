import {expect,it} from 'vitest';
import {loadModel} from '../../../src/lib/model/load';
import {inventory} from '../extraction/pages';
import {currentPlan} from './plan';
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
  const intervals=pages.map(p=>({key:p.key,hash:p.hash,work:job.id,from:0,to:p.length,outcome:'found' as const}));
  const run={...job,evidence,complete:true,outcome:'found' as const};
  expect(()=>readingLog({runs:[run,run],intervals})).toThrow(/duplicate/);
  expect(confirmedRuns([job],{runs:[run],intervals},pages)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals},pages,folders)[0].complete).toBe(true);
  expect(confirmedRuns([job],{runs:[run],intervals:[]},pages,folders)[0].complete).toBe(false);
});
