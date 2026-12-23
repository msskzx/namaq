import { readFileSync } from 'node:fs';
import { loadModel } from '../../../src/lib/model/load';
import { readingDefinitions,readingChecklist } from '../../../src/lib/glossary/registry';
import { inventory } from '../extraction/pages';
import { confirmedRuns,coverage,readingLog,type Run } from './coverage';
import { currentPlan,type Work } from './plan';

export type Request = {source?:string;domain?:string;unit?:string;predicate?:string;ledger?:string;plan?:boolean};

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

export function requestReadings(request:Request) {
  const folders = loadModel('.');
  const definitions = readingDefinitions();
  const units = new Set(folders.filter(f=>!request.source||f.work.slug===request.source||f.witnesses.some(w=>w.slug===request.source))
    .flatMap(f=>f.units.map(u=>u.unit.id)).filter(id=>!request.unit||id===request.unit));
  const predicates = new Set(definitions.filter(d=>'shape' in d && d.shape!=='reserved' && (!request.domain||d.domain===request.domain)
    && (!request.predicate||d.id===request.predicate)).map(d=>d.id));
  if (!units.size||!predicates.size) throw Error('No readings match the requested scope');
  const log = readingLog(request.ledger?JSON.parse(readFileSync(request.ledger,'utf8')):{runs:[],intervals:[]});
  const work = currentPlan(undefined,folders);
  const runs = log.runs.length?confirmedRuns(work,log,inventory().pages,folders):[];
  const report = pendingReadings(work,runs,units,predicates);
  if (request.plan) return report;
  const guides = [...new Set(report.pending.map(job=>job.predicate))].map(id=>readingChecklist(definitions,id));
  return {...report,guides};
}
