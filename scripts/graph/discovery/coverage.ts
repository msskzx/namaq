import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { readingSnapshot } from '../../../src/lib/model/verification';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence,UnresolvedMention,keyOf } from '../../../src/lib/knowledge/evidence';
import { inventory,progress } from '../extraction/pages';
import { existsSync,readFileSync } from 'node:fs';
import { z } from 'zod';
import { currentPlan,hash,readingExtent,type Work } from './plan';

export type Run = Work & {outcome:'found'|'absent'|'ambiguous'|'unsupported'|'failed';evidence:string[];complete:boolean};
export function coverage(work:Work[],runs:Run[]) {
  const counts = {found:0,absent:0,ambiguous:0,unsupported:0,failed:0,pending:0,stale:0};
  const byId = new Map(runs.map(r=>[r.id,r]));
  const pair = (w:Work)=>JSON.stringify([w.unit,w.predicate]);
  const prior = new Set(runs.map(pair));
  for (const w of work) {
    const r = byId.get(w.id);
    if (!r) counts[prior.has(pair(w))?'stale':'pending']++;
    else if ((r.outcome==='found' || r.outcome==='absent') && (!r.complete || (r.outcome==='found')!==!!r.evidence.length)) counts.pending++;
    else counts[r.outcome]++;
  }
  const complete = counts.found+counts.absent;
  return {counts,complete,total:work.length,ratio:work.length ? complete/work.length : null};
}

const outcome = z.enum(['found','absent','unsupported','failed','ambiguous']);
const text = z.string().min(1);
const nonblank = z.string().trim().min(1);
const review = z.strictObject({
  readers:z.array(nonblank).length(2),
  verifier:nonblank,
  issue:z.strictObject({page:text,quote:text,question:nonblank}).optional(),
}).refine(r=>new Set([...r.readers,r.verifier]).size===3,'Three distinct runs required');
const ledger = z.strictObject({
  intervals:z.array(z.strictObject({work:text.optional(),key:text,hash:text,from:z.number().int(),to:z.number().int(),outcome})),
  runs:z.array(z.strictObject({unit:text,predicate:text,source:text,witness:text,dependencies:text,definition:text,
    extractor:text,range:z.enum(['whole-unit','cited-pages']),id:text,outcome,evidence:z.array(text),complete:z.boolean(),review})),
});
export function readingLog(input:unknown) {
  const log = ledger.parse(input);
  for (const {id,outcome,evidence,complete,review,...work} of log.runs) {
    if (id!==hash(work)) throw new Error('invalid work ID');
    if (outcome==='ambiguous') {
      if (!review.issue || !review.issue.quote.trim() || complete || evidence.length || log.intervals.some(i=>i.work===id))
        throw Error('An ambiguous reading needs an open question and no completed work');
    } else if (review.issue) throw Error('Resolve the question before completing the reading');
  }
  if (new Set(log.runs.map(r=>r.id)).size!==log.runs.length) throw new Error('duplicate work ID');
  return log;
}

export const savedLedger = 'data/graph/readings/ledger.json';

export function loadLedger(path?:string) {
  if (!path&&!existsSync(savedLedger)) return readingLog({runs:[],intervals:[]});
  return readingLog(JSON.parse(readFileSync(path??savedLedger,'utf8')));
}

export function confirmedRuns(work:Work[],log:ReturnType<typeof readingLog>,pages:ReturnType<typeof inventory>['pages'],folders=loadModel('.')) {
  if (!log.runs.length) return [];
  const current = new Set(work.map(w=>w.id));
  const lookup = unitLookup(folders);
  const source = new Map(pages.map(p=>[p.key,p]));
  let revisions:ReturnType<typeof readingSnapshot>|undefined;
  return log.runs.map(run=>{
    const incomplete = {...run,complete:false,outcome:'failed' as const};
    if (!current.has(run.id)) return incomplete;
    const context = lookup(run.unit);
    if (!context) return incomplete;
    const {file,folder} = context;
    const {range,pages:paths} = readingExtent(folder,file);
    const keys = new Set(paths);
    if (run.review.issue) {
      const {page,quote} = run.review.issue;
      return keys.has(page) && source.has(page) && readFileSync(page,'utf8').includes(quote) ? run : incomplete;
    }
    if (range!=='whole-unit') return incomplete;
    if (!run.complete || !['found','absent'].includes(run.outcome)) return incomplete;
    const required = [...keys].flatMap(k=>source.get(k)??[]);
    const intervals = log.intervals.filter(i=>i.work===run.id);
    if (intervals.some(i=>!keys.has(i.key)||source.get(i.key)?.hash!==i.hash)) return incomplete;
    if (required.length!==keys.size || !progress(required,intervals).complete) return incomplete;
    if (intervals.some(i=>i.outcome==='found') !== (run.outcome==='found')) return incomplete;
    const claims = file.assertions.filter(a=>a.predicate===run.predicate && a.status!=='REJECTED');
    if (run.outcome==='absent') return claims.length ? incomplete : run;
    const ids = new Set(run.evidence);
    if (!claims.length || ids.size!==claims.length || ids.size!==run.evidence.length) return incomplete;
    for (const a of claims) {
      const id = keyOf('assertion',run.unit,a.id);
      if (!ids.has(id) || a.verification!=='CHECKED' || !a.checkedRevision) return incomplete;
      revisions ??= readingSnapshot(folders,'.');
      if (revisions.get(id)?.revision!==a.checkedRevision) return incomplete;
      try {resolveEvidence({unit:run.unit,assertion:a.id,predicate:a.predicate},lookup);}
      catch (err) {if (err instanceof UnresolvedMention) return incomplete;throw err;}
    }
    return run;
  });
}

export async function reportCoverage(args:string[]) {
  const research=args.includes('--research');
  const folders=loadModel('.');
  const {readAnnotations,researchReading}=await import('../extraction/historyRecovery');
  const findings=research?researchReading(folders,readAnnotations()):undefined;
  const path = args.find(arg=>arg.startsWith('--ledger='))?.slice(9);
  const log = loadLedger(path);
  const work = currentPlan();
  const excluded = readingDefinitions().filter(d=>'shape' in d && d.shape==='reserved').length * new Set(work.map(w=>w.unit)).size;
  const {pages,missing,unmapped,...scope} = inventory();
  const details = args.includes('--details');
  const runs = confirmedRuns(work,log,pages,folders);
  const valid = new Set(runs.filter(r=>coverage([r],[r]).complete===1).map(r=>r.id));
  const intervals = log.intervals.filter(i=>i.work && valid.has(i.work));
  console.log(JSON.stringify({...coverage(work,runs),researchFindings:findings?.size,excluded,pages:progress(pages,intervals),...(details && {pageIndex:pages}),...scope,
    missing:details?missing:missing.length,unmapped:details?unmapped:unmapped.length},null,2));
}
