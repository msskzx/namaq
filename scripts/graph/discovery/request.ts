import { renameSync,writeFileSync } from 'node:fs';
import { loadModel } from '../../../src/lib/model/load';
import { readingDefinitions,readingChecklist } from '../../../src/lib/glossary/registry';
import { inventory } from '../extraction/pages';
import { confirmedRuns,coverage,loadLedger,savedLedger,type Run } from './coverage';
import { currentPlan,type Work } from './plan';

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
export function mergeReadings(saved:Ledger,update:Ledger,selected:Work[],checked:Run[]) {
  const current = new Set(selected.map(job=>job.id));
  if (!update.runs.length||coverage(update.runs,checked).complete!==update.runs.length||
    update.runs.some(r=>!current.has(r.id))) throw Error('Reading is incomplete, stale or outside the requested scope');
  const ids = new Set(update.runs.map(r=>r.id));
  if (update.intervals.some(i=>!i.work||!ids.has(i.work))) throw Error('Unrelated reading interval');
  const key = (r:Run)=>JSON.stringify([r.unit,r.predicate]);
  const replacements = new Set(update.runs.map(key));
  const retired = new Set(saved.runs.filter(r=>replacements.has(key(r))).map(r=>r.id));
  return {
    runs:[...saved.runs.filter(r=>!retired.has(r.id)),...update.runs],
    intervals:[...saved.intervals.filter(i=>!i.work||!retired.has(i.work)),...update.intervals],
  };
}

export function staleReadings() {
  const log = loadLedger();
  if (!log.runs.length) return [];
  const folders = loadModel('.');
  const work = currentPlan(undefined,folders);
  const checked = confirmedRuns(work,log,inventory().pages,folders);
  const current = new Set(work.map(job=>job.id));
  return checked.filter(r=>!current.has(r.id)||coverage([r],[r]).complete!==1)
    .map(r=>({unit:r.unit,predicate:r.predicate,reason:current.has(r.id)?'incomplete evidence or pages':'revision changed or removed'}));
}

export function checkSavedReadings() {
  const stale = staleReadings();
  if (stale.length) throw Error('Recheck saved readings: '+stale.map(r=>r.unit+'/'+r.predicate).join(', '));
}

export function requestReadings(request:Request) {
  const folders = loadModel('.');
  const definitions = readingDefinitions();
  const units = new Set(folders.filter(f=>!request.source||f.work.slug===request.source||f.witnesses.some(w=>w.slug===request.source))
    .flatMap(f=>f.units.map(u=>u.unit.id)).filter(id=>!request.unit||id===request.unit));
  const predicates = new Set(definitions.filter(d=>'shape' in d && d.shape!=='reserved' && (!request.domain||d.domain===request.domain)
    && (!request.predicate||d.id===request.predicate)).map(d=>d.id));
  if (!units.size||!predicates.size) throw Error('No readings match the requested scope');
  const log = loadLedger(request.ledger);
  const work = currentPlan(undefined,folders);
  const runs = log.runs.length?confirmedRuns(work,log,inventory().pages,folders):[];
  if (request.save) {
    if (!request.ledger||request.plan) throw Error('Use --save with --ledger and without --plan');
    const selected = work.filter(job=>units.has(job.unit)&&predicates.has(job.predicate));
    const merged = mergeReadings(loadLedger(),log,selected,runs);
    const temp = savedLedger+'.'+process.pid;
    writeFileSync(temp,JSON.stringify(merged,null,2)+'\n',{flag:'wx'});
    renameSync(temp,savedLedger);
    return {saved:log.runs.length};
  }
  const report = pendingReadings(work,runs,units,predicates);
  if (request.plan) return report;
  const guides = [...new Set(report.pending.map(job=>job.predicate))].map(id=>readingChecklist(definitions,id));
  return {...report,guides};
}
