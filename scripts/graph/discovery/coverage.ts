import { supportsUnit } from '../../../src/lib/glossary/capabilities';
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
  for (const {id,outcome,evidence:_evidence,complete,review,...work} of log.runs) {
    if (id!==hash(work)) throw new Error('invalid work ID');
    if (outcome==='ambiguous') {
      if (!review.issue || !review.issue.quote.trim() || complete || log.intervals.some(i=>i.work===id))
        throw Error('An ambiguous reading needs an open question and no page coverage');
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
    const {range,pages:paths,segments} = readingExtent(folder,file);
    const contains = (key:string,from:number,to:number)=>segments.some(s=>s.key===key && s.from<=from && to<=s.to);
    if (run.review.issue) {
      const {page,quote} = run.review.issue;
      if (!paths.includes(page) || !source.has(page)) return incomplete;
      const body = readFileSync(page,'utf8');
      if (!segments.some(s=>s.key===page && body.slice(s.from,s.to).includes(quote))) return incomplete;
      if (!run.evidence.length) return run;
    }
    if (range!=='whole-unit') return incomplete;
    const pending = run.outcome==='ambiguous';
    if (!pending && (!run.complete || !['found','absent'].includes(run.outcome))) return incomplete;
    const intervals = log.intervals.filter(i=>i.work===run.id);
    if (!segments.length || intervals.some(i=>!contains(i.key,i.from,i.to)||source.get(i.key)?.hash!==i.hash)) return incomplete;
    for (const {key,from,to} of segments) {
      const page = source.get(key);
      if (!page || to>page.length) return incomplete;
      if (pending) continue;
      const parts = intervals.filter(i=>i.key===key && i.from>=from && i.to<=to)
        .map(i=>({...i,from:i.from-from,to:i.to-from}));
      if (!progress([{...page,length:to-from}],parts).complete) return incomplete;
    }
    const found = intervals.filter(i=>i.outcome==='found');
    if (!!found.length !== (run.outcome==='found')) return incomplete;
    if (intervals.some(i=>i.outcome==='absent' && found.some(f=>f.key===i.key && i.from<f.to && f.from<i.to))) return incomplete;
    const supported = new Set<typeof found[number]>();
    const ids = new Set(run.evidence);
    const claims = file.assertions.filter(a=>a.predicate===run.predicate && a.status!=='REJECTED' &&
      (!pending || ids.has(keyOf('assertion',run.unit,a.id))));
    if (run.outcome==='absent') return claims.length ? incomplete : run;
    if (!claims.length || ids.size!==claims.length || ids.size!==run.evidence.length) return incomplete;
    for (const a of claims) {
      const id = keyOf('assertion',run.unit,a.id);
      if (!ids.has(id) || a.verification!=='CHECKED' || !a.checkedRevision) return incomplete;
      revisions ??= readingSnapshot(folders,'.');
      if (revisions.get(id)?.revision!==a.checkedRevision) return incomplete;
      try {
        const evidence = resolveEvidence({unit:run.unit,assertion:a.id,predicate:a.predicate},lookup);
        const statements = [
          ...evidence.statements, ...evidence.counterEvidence??[], ...evidence.withheldStatements??[],
          ...evidence.reportJudgments?.map(j=>j.verdict)??[],
        ];
        for (const quote of statements.flatMap(s=>s.quotes)) {
          const [,start,end] = JSON.parse(quote.anchor);
          if (!contains(quote.source.filePath,Number(start),Number(end))) return incomplete;
          if (pending) continue;
          const overlaps = (i:typeof intervals[number]) => i.key===quote.source.filePath && i.from<Number(end) && Number(start)<i.to;
          if (intervals.some(i=>i.outcome==='absent' && overlaps(i))) return incomplete;
          const covering = found.filter(overlaps);
          if (!covering.length) return incomplete;
          for (const interval of covering) supported.add(interval);
        }
      } catch (err) {if (err instanceof UnresolvedMention) return incomplete;throw err;}
    }
    return found.every(i=>supported.has(i)) ? run : incomplete;
  });
}

export async function reportCoverage(args:string[]) {
  const research=args.includes('--research');
  const folders=loadModel('.');
  const {readAnnotations,researchReading}=await import('../extraction/historyRecovery');
  const findings=research?researchReading(folders,readAnnotations()):undefined;
  const path = args.find(arg=>arg.startsWith('--ledger='))?.slice(9);
  const log = loadLedger(path);
  const work = currentPlan(undefined,folders);
  const excluded = readingDefinitions().filter(d=>'shape' in d && !supportsUnit(d)).length * new Set(work.map(w=>w.unit)).size;
  const {pages,missing,unmapped,...scope} = inventory();
  const details = args.includes('--details');
  const runs = confirmedRuns(work,log,pages,folders);
  const valid = new Set(runs.filter(r=>coverage([r],[r]).complete===1).map(r=>r.id));
  const intervals = log.intervals.filter(i=>i.work && valid.has(i.work));
  console.log(JSON.stringify({...coverage(work,runs),researchFindings:findings?.size,excluded,pages:progress(pages,intervals),...(details && {pageIndex:pages}),...scope,
    missing:details?missing:missing.length,unmapped:details?unmapped:unmapped.length},null,2));
}
