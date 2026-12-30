import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {mergeReadings,pendingReadings,reviewBases,preserveQuestions} from './request';
import {isBounded} from '../../../src/lib/model/coverage';
import {readingSnapshot} from '../../../src/lib/model/verification';
import {loadModel} from '../../../src/lib/model/load';
import {inventory} from '../extraction/pages';
import {currentPlan,readingExtent} from './plan';
import {confirmedRuns,loadLedger,readingLog} from './coverage';
import {unitLookup} from '../../../src/lib/model/review';
import {keyOf,resolveEvidence} from '../../../src/lib/knowledge/evidence';

it('binds a whole reading to all its findings without counting an incomplete page',()=>{
  const {folder,file}=loadModel('.').flatMap(folder=>folder.units.map(file=>({folder,file})))
    .find(({file})=>isBounded(file)&&file.identifications.every(i=>i.basis.every(b=>!b.span.includes('#')))&&
      file.assertions.some(a=>a.predicate==='CHILD_OF')&&file.assertions.filter(a=>a.predicate==='CHILD_OF').every(a=>a.status==='PROPOSED'))!;
  const folders=[{...folder,units:[file]}];
  const claim=file.assertions.find(a=>a.predicate==='CHILD_OF')!;
  file.assertions.push({...claim,id:'extra1'},{...claim,id:'extra2'});
  const revisions=readingSnapshot(folders,'.');
  const evidence=file.assertions.filter(a=>a.predicate==='CHILD_OF').map(a=>{
    const id=keyOf('assertion',file.unit.id,a.id);
    a.verification='CHECKED';
    a.checkedRevision=revisions.get(id)!.revision;
    return id;
  });
  const [job]=currentPlan('CHILD_OF',folders);
  const {pages}=inventory();
  const {segments}=readingExtent(folder,file);
  const keys=new Set(segments.map(s=>s.key));
  const cited = new Set(file.statements.filter(s=>file.assertions.some(a=>a.predicate==='CHILD_OF' && a.restsOn.includes(s.id))).flatMap(s=>s.spans));
  const intervals=segments.map(p=>({
    ...p,hash:pages.find(page=>page.key===p.key)!.hash,work:job.id,
    outcome:file.spans.some(s=>cited.has(s.id) && p.key.endsWith('/v'+s.volume+'/'+s.page+'.md'))?'found' as const:'absent' as const,
  }));
  const run={...job,review:{readers:['a','b'],verifier:'c'},evidence,complete:true,outcome:'found' as const};
  expect(()=>readingLog({runs:[run,run],intervals})).toThrow(/duplicate/);
  expect(()=>readingLog({runs:[{...run,review:undefined}],intervals})).toThrow();
  for (const review of [{readers:['a','a'],verifier:'c'},{readers:['a','b'],verifier:' b '}])
    expect(()=>readingLog({runs:[{...run,review}],intervals})).toThrow(/distinct/);
  const missed = {...run,evidence:run.evidence.slice(1)};
  expect(confirmedRuns([job],{runs:[missed],intervals},pages,folders)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals},pages)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals},pages,folders)[0].complete).toBe(true);
  const page=intervals[0].key;
  const issue={page,quote:readFileSync(page,'utf8').slice(segments[0].from,segments[0].to).trim().slice(0,30),question:'Which event does the other account refer to?'};
  const open=readingLog({runs:[{...run,review:{...run.review,issue},complete:false,outcome:'ambiguous',evidence:evidence.slice(0,1)}],intervals:[]});
  const partial=confirmedRuns([job],open,pages,folders);
  expect(partial[0].outcome).toBe('ambiguous');
  expect(pendingReadings([job],partial,new Set([job.unit]),new Set([job.predicate])).reusable).toBe(0);
  const expanded=structuredClone(open);
  expanded.runs[0].evidence.push(evidence[1]);
  const checkedExpansion=confirmedRuns([job],expanded,pages,folders);
  expect(()=>mergeReadings(open,expanded,[job],checkedExpansion,reviewBases(open))).toThrow(/fresh/);
  expanded.runs[0].review={readers:['d','e'],verifier:'f',issue};
  const saved=structuredClone(mergeReadings(open,expanded,[job],checkedExpansion,reviewBases(open)));
  expanded.runs[0].evidence.reverse();
  expect(()=>mergeReadings(saved,expanded,[job],checkedExpansion,reviewBases(saved))).not.toThrow();
  const checkedRevision=claim.checkedRevision;
  for (const verification of [undefined,'AS_PRINTED','CHECKED'] as const) {
    claim.verification=verification;
    claim.checkedRevision=verification==='CHECKED'?'expired':undefined;
    expect(confirmedRuns([job],open,pages,folders)[0].outcome).toBe('failed');
    const checked=confirmedRuns([job],{runs:[run],intervals},pages,folders);
    expect(pendingReadings([job],checked,new Set([job.unit]),new Set([job.predicate])).reusable).toBe(0);
    expect(()=>mergeReadings({runs:[],intervals:[]},{runs:[run],intervals},[job],checked,new Map())).toThrow(/incomplete/);
  }
  claim.verification='CHECKED';
  claim.checkedRevision=checkedRevision;
  const empty=intervals.map(i=>({...i,outcome:'absent' as const}));
  expect(confirmedRuns([job],{runs:[run],intervals:empty},pages,folders)[0].complete).toBe(false);
  const positive=intervals.find(i=>i.outcome==='found')!;
  expect(confirmedRuns([job],{runs:[run],intervals:[...empty,positive]},pages,folders)[0].complete).toBe(false);
  const split=intervals.flatMap(i=>i===positive?[{...i,to:i.from+1},{...i,from:i.from+1,outcome:'absent' as const}]:[i]);
  expect(confirmedRuns([job],{runs:[run],intervals:split},pages,folders)[0].complete).toBe(false);
  const reversed=intervals.map(i=>({...i,outcome:i.outcome==='found'?'absent' as const:'found' as const}));
  expect(confirmedRuns([job],{runs:[run],intervals:reversed},pages,folders)[0].complete).toBe(false);
  const other=pages.find(p=>!keys.has(p.key))!;
  for (const extra of [{...intervals[0],key:other.key,hash:other.hash,to:other.length},{...intervals[0],hash:'stale'}])
    expect(confirmedRuns([job],{runs:[run],intervals:[...intervals,extra]},pages,folders)[0].complete).toBe(false);
  expect(confirmedRuns([job],{runs:[run],intervals:[]},pages,folders)[0].complete).toBe(false);
});


it('keeps a source question open until a complete reading replaces it',()=>{
  const folders=loadModel('.');
  const job=currentPlan('CHILD_OF',folders).find(w=>folders.some(f=>f.units.some(u=>u.unit.id===w.unit && isBounded(u) && u.spans.length &&
    !u.assertions.some(a=>a.predicate===w.predicate))))!;
  const folder=folders.find(f=>f.units.some(u=>u.unit.id===job.unit))!;
  const file=folder.units.find(u=>u.unit.id===job.unit)!;
  const {segments}=readingExtent(folder,file);
  const keys=new Set(segments.map(s=>s.key));
  const pages=inventory().pages.filter(p=>keys.has(p.key));
  const page=segments[0].key;
  const quote=readFileSync(page,'utf8').slice(segments[0].from,segments[0].to).trim().slice(0,30);
  const review={readers:['a','b'],verifier:'c',issue:{page,quote,question:'Who is the speaker?'}};
  const open={...job,review,evidence:[],complete:false,outcome:'ambiguous' as const};
  const log=readingLog({runs:[open],intervals:[]});
  const checked=confirmedRuns([job],log,pages,folders);
  const saved=mergeReadings({runs:[],intervals:[]},log,[job],checked,reviewBases({runs:[],intervals:[]},[job]));
  expect(pendingReadings([job],checked,new Set([job.unit]),new Set([job.predicate])).pending).toHaveLength(1);
  const invalid=structuredClone(log);
  invalid.runs[0].review.issue!.quote='invented quotation';
  expect(()=>mergeReadings(saved,invalid,[job],confirmedRuns([job],invalid,pages,folders),reviewBases(saved))).toThrow(/incomplete/);
  const final={...job,review:{readers:['d','e'],verifier:'f'},evidence:[],complete:true,outcome:'absent' as const};
  const intervals=segments.map(p=>({...p,hash:pages.find(page=>page.key===p.key)!.hash,work:job.id,outcome:'absent' as const}));
  const wrong=intervals.map(i=>({...i,outcome:'found' as const}));
  expect(confirmedRuns([job],{runs:[final],intervals:wrong},pages,folders)[0].complete).toBe(false);
  const completed=readingLog({runs:[final],intervals});
  const resolved=mergeReadings(saved,completed,[job],confirmedRuns([job],completed,pages,folders),reviewBases(saved));
  expect(resolved.runs).toEqual([final]);
  expect(()=>preserveQuestions(saved,{runs:[],intervals:[]})).toThrow(/Unresolved/);
  expect(()=>preserveQuestions(saved,resolved)).not.toThrow();
  const stale=structuredClone(log);
  stale.runs[0].review={...review,readers:['g','h'],verifier:'i'};
  expect(()=>mergeReadings(resolved,stale,[job],checked,reviewBases(saved))).toThrow(/Refresh/);
  const changed=structuredClone(log);
  changed.runs[0].review.issue!.question='Which date?';
  expect(()=>mergeReadings(saved,changed,[job],checked,reviewBases(saved))).toThrow(/fresh/);
  completed.runs[0].review.verifier='a';
  expect(()=>mergeReadings(saved,completed,[job],confirmedRuns([job],completed,pages,folders),reviewBases(saved))).toThrow(/fresh/);
});

it('rejects a completed reading that marks the author’s verdict absent',()=>{
  const folders=loadModel('.');
  const lookup=unitLookup(folders);
  const ledger=loadLedger();
  const [{run,verdict}]=ledger.runs.filter(r=>r.complete).flatMap(run=>run.evidence.flatMap(id=>{
    const [,unit,assertion]=JSON.parse(id);
    const {predicate}=lookup(unit)!.file.assertions.find(a=>a.id===assertion)!;
    const evidence=resolveEvidence({unit,assertion,predicate},lookup);
    return evidence.reportJudgments?.map(j=>({run,verdict:j.verdict.quotes[0]}))??[];
  }));
  const [,start]=JSON.parse(verdict.anchor);
  const intervals=ledger.intervals.filter(i=>i.work===run.id);
  const pages=inventory().pages;
  const check=(parts:typeof intervals)=>confirmedRuns([run],{runs:[run],intervals:parts},pages,folders)[0].complete;
  expect(check(intervals)).toBe(true);
  const split=intervals.flatMap(i=>i.key!==verdict.source.filePath?[i]:[
    {...i,to:Number(start)},{...i,from:Number(start),outcome:'absent' as const},
  ].filter(part=>part.from<part.to));
  expect(check(split)).toBe(false);
});

it('keeps the preceding biography on Bilal’s opening page out of his questions and completed reading',()=>{
  const folders=loadModel('.');
  const unit='siyar-v4-76-bilal';
  const {file,folder}=unitLookup(folders)(unit)!;
  const {segments}=readingExtent(folder,file);
  const first=segments[0];
  const pages=inventory().pages.filter(p=>segments.some(s=>s.key===p.key));
  const run=loadLedger().runs.find(r=>r.unit===unit && r.complete)!;
  const intervals=loadLedger().intervals.filter(i=>i.work===run.id);
  const check=(parts:typeof intervals)=>confirmedRuns([run],{runs:[run],intervals:parts},pages,folders)[0].complete;
  expect(check(intervals)).toBe(true);
  expect(check(intervals.map(i=>i.key===first.key?{...i,from:0}:i))).toBe(false);
  expect(check(intervals.map(i=>i.key===first.key?{...i,from:first.from+1}:i))).toBe(false);
  const question=(quote:string)=>{
    const issue={page:first.key,quote,question:'Who is being described?'};
    const open={...run,review:{...run.review,issue},complete:false,outcome:'ambiguous' as const};
    return confirmedRuns([run],{runs:[open],intervals:[]},pages,folders)[0].outcome;
  };
  const adjacent='وَقَدْ عُدَّ وَلَدُهُ عَمْرٌو';
  expect(readFileSync(first.key,'utf8')).toContain(adjacent);
  expect(question(adjacent)).toBe('failed');
  expect(question('وَأُمُّهُ: حَمَامَةُ')).toBe('ambiguous');
});
