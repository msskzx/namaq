import { requireFreshReview,writeReviews } from './review';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { readingSnapshot } from '../../../src/lib/model/verification';
import { loadModel } from '../../../src/lib/model/load';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { inventory } from '../extraction/pages';
import { confirmedRuns,coverage,readingLog,loadLedger,savedLedger,type Run } from './coverage';
import { supportsUnit,unitEndpoints } from '../../../src/lib/glossary/capabilities';
import { readFileSync } from 'node:fs';
import { hash,readingGuide,currentPlan,readingExtent,type Work } from './plan';

export type Request = {source?:string;domain?:string;unit?:string;predicate?:string;ledger?:string;plan?:boolean;save?:boolean};

export function pendingReadings(work:Work[],runs:Run[],units:Set<string>,predicates:Set<string>) {
  const selected = (job:Work)=>units.has(job.unit)&&predicates.has(job.predicate);
  const selectedWork = work.filter(selected);
  if (!selectedWork.length) throw Error('No readings match the requested scope');
  const complete = new Set(runs.filter(r=>r.complete && (r.outcome==='found'?r.evidence.length>0:r.outcome==='absent'&&!r.evidence.length)).map(r=>r.id));
  const prior = new Set(runs.map(r=>JSON.stringify([r.unit,r.predicate])));
  const pending = selectedWork.filter(job=>!complete.has(job.id));
  return {
    selected:coverage(selectedWork,runs),
    outside:coverage(work.filter(job=>!selected(job)),runs),
    reusable:selectedWork.length-pending.length,
    pending:pending.map(job=>({...job,reason:prior.has(JSON.stringify([job.unit,job.predicate]))?'recheck':'new'})),
  };
}

type Ledger = ReturnType<typeof loadLedger>;
const key = (r:Work)=>JSON.stringify([r.unit,r.predicate]);
export function reviewBases(log:Ledger, jobs:Work[] = []) {
  const bases=new Map<string,string|null>(jobs.map(job=>[key(job),null]));
  for(const run of log.runs) bases.set(key(run),hash({run,intervals:log.intervals.filter(i=>i.work===run.id)}));
  return bases;
}

export function preserveQuestions(previous:Ledger,current:Ledger) {
  const keys=new Set(current.runs.map(key));
  for(const run of previous.runs) {
    if(run.review.issue && !keys.has(key(run))) throw Error('Unresolved reading removed '+key(run));
  }
}

function assertFreshRuns(saved:Ledger,update:Ledger) {
  const prior = new Map(saved.runs.map(r=>[key(r),r]));
  for (const run of update.runs) {
    const old = prior.get(key(run));
    if (!old) continue;
    const evidence = new Set(old.evidence);
    if (old.id===run.id && old.outcome===run.outcome && hash(old.review)===hash(run.review) &&
        evidence.size===run.evidence.length && run.evidence.every(id=>evidence.has(id))) continue;
    requireFreshReview([old.review],run.review);
  }
}

export function mergeReadings(saved:Ledger,update:Ledger,selected:Work[],checked:Run[],bases:ReadonlyMap<string,string|null>) {
  const current = new Set(selected.map(job=>job.id));
  const accepted = new Set(checked.filter(recordable).map(r=>r.id));
  if (!update.runs.length || update.runs.some(r=>!accepted.has(r.id)) ||
    update.runs.some(r=>!current.has(r.id))) throw Error('Reading is incomplete, stale or outside the requested scope');
  const ids = new Set(update.runs.map(r=>r.id));
  if (update.intervals.some(i=>!i.work||!ids.has(i.work))) throw Error('Unrelated reading interval');
  const currentBases=reviewBases(saved);
  for(const run of update.runs) {
    if(bases.get(key(run))!==(currentBases.get(key(run))??null)) throw Error('Reading changed. Refresh '+key(run));
  }
  assertFreshRuns(saved,update);
  const replacements = new Set(update.runs.map(key));
  const retired = new Set(saved.runs.filter(r=>replacements.has(key(r))).map(r=>r.id));
  return {
    runs:[...saved.runs.filter(r=>!retired.has(r.id)),...update.runs],
    intervals:[...saved.intervals.filter(i=>!i.work||!retired.has(i.work)),...update.intervals],
  };
}

function recordable(run:Run) {
  return run.outcome==='ambiguous' || coverage([run],[run]).complete===1;
}

export function staleReadings(log=loadLedger(),folders=loadModel('.')) {
  if (!log.runs.length) return [];
  const work = currentPlan(undefined,folders);
  const checked = confirmedRuns(work,log,inventory().pages,folders);
  const current = new Set(work.map(job=>job.id));
  return checked.filter(r=>!current.has(r.id)||!recordable(r))
    .map(r=>({unit:r.unit,predicate:r.predicate,reason:current.has(r.id)?'incomplete evidence or pages':'revision changed or removed'}));
}

export function checkSavedReadings(previous?:Ledger) {
  const log = loadLedger();
  if (previous) {
    preserveQuestions(previous,log);
    assertFreshRuns(previous,log);
  }
  const folders=loadModel('.');
  const stale = staleReadings(log,folders);
  if (stale.length) throw Error('Recheck saved readings: '+stale.map(r=>r.unit+'/'+r.predicate).join(', '));
  return verifiedEvidence(log,folders);
}

export function verifiedEvidence(log:Ledger,folders:ReturnType<typeof loadModel>) {
  const verified=new Set(log.runs.flatMap(r=>r.evidence));
  for(const folder of folders) for(const file of folder.units) for(const assertion of file.assertions) {
    if(assertion.verification!=='CHECKED') continue;
    const id=keyOf('assertion',file.unit.id,assertion.id);
    if(!verified.has(id)) throw Error('Missing verified extraction '+id);
  }
  return verified;
}

export function updateLedger(path:string, merge:(saved:Ledger)=>Ledger) {
  writeReviews(path,()=>merge(loadLedger(path===savedLedger ? undefined : path)));
}

export function requestReadings(request:Request) {
  const folders = loadModel('.');
  const definitions = readingDefinitions();
  const units = new Set(folders.filter(f=>!request.source||f.work.slug===request.source||f.witnesses.some(w=>w.slug===request.source))
    .flatMap(f=>f.units.map(u=>u.unit.id)).filter(id=>!request.unit||id===request.unit));
  const owners = new Set(definitions.filter(d=>d.kind==='entity' && d.domain===request.domain).map(d=>d.id));
  const predicates = new Set(definitions.filter(d=>'shape' in d && supportsUnit(d) &&
    (!request.domain || d.domain===request.domain || d.kind==='property' && unitEndpoints(d).source.some(id=>owners.has(id))) &&
    (!request.predicate || d.id===request.predicate)).map(d=>d.id));
  if (!units.size||!predicates.size) throw Error('No readings match the requested scope');
  const bases=new Map<string,string|null>();
  function incoming(path:string) {
    const input=JSON.parse(readFileSync(path,'utf8'));
    for(const run of input.runs) {
      bases.set(key(run),run.base);
      delete run.base;
    }
    return readingLog(input);
  }
  const log = request.save && request.ledger ? incoming(request.ledger) : loadLedger(request.ledger);
  const work = currentPlan(undefined,folders);
  const pages = log.runs.length || !request.plan ? inventory().pages : [];
  const runs = log.runs.length?confirmedRuns(work,log,pages,folders):[];
  if (request.save) {
    if (!request.ledger||request.plan) throw Error('Use --save with --ledger and without --plan');
    const selected = work.filter(job=>units.has(job.unit)&&predicates.has(job.predicate));
    updateLedger(savedLedger, saved=>mergeReadings(saved,log,selected,runs,bases));
    return {saved:log.runs.length};
  }
  const summary = pendingReadings(work,runs,units,predicates);
  const prior=reviewBases(request.ledger ? loadLedger() : log);
  const report = {...summary,pending:summary.pending.map(job=>({...job,base:prior.get(key(job))??null}))};
  if (request.plan) return report;
  const guides = [...new Set(report.pending.map(job=>job.predicate))].map(id=>readingGuide(definitions,id));
  const pending = new Set(report.pending.map(job=>job.unit));
  const index = new Map(pages.map(page=>[page.key,page]));
  const passages = folders.flatMap(folder=>folder.units.filter(file=>pending.has(file.unit.id)).map(file=>{
    const extent = readingExtent(folder,file);
    const pages = extent.pages.map(key=>{
      const page = index.get(key);
      if (!page) throw Error('Missing source page '+key);
      return page;
    });
    return {unit:file.unit.id,bounds:file.unit.bounds,pages,segments:extent.segments};
  }));
  const revisions = request.unit ? readingSnapshot(folders,'.') : undefined;
  const assertions = revisions && folders.flatMap(f=>f.units.filter(u=>u.unit.id===request.unit).flatMap(u=>
    u.assertions.filter(a=>a.status!=='REJECTED' && predicates.has(a.predicate)).map(a=>{
      const evidence = keyOf('assertion',u.unit.id,a.id);
      return {id:a.id,predicate:a.predicate,evidence,revision:revisions.get(evidence)!.revision};
    })));
  return {...report,guides,passages,assertions,questions:runs.filter(r=>r.review.issue && units.has(r.unit) && predicates.has(r.predicate))
    .map(r=>({unit:r.unit,predicate:r.predicate,...r.review.issue}))};
}
