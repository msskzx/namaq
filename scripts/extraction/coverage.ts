import { inventory,progress } from './pages';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { currentPlan,hash,type Work } from './plan';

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
const ledger = z.strictObject({
  intervals:z.array(z.strictObject({key:text,hash:text,from:z.number().int(),to:z.number().int(),outcome})),
  runs:z.array(z.strictObject({unit:text,predicate:text,source:text,witness:text,dependencies:text,definition:text,
    extractor:text,range:z.literal('whole-unit'),id:text,outcome,evidence:z.array(text),complete:z.boolean()})),
});
export function readingLog(input:unknown) {
  const log = ledger.parse(input);
  for (const {id,outcome:_outcome,evidence:_evidence,complete:_complete,...work} of log.runs) if (id!==hash(work)) throw new Error('invalid work ID');
  if (new Set(log.runs.map(r=>r.id)).size!==log.runs.length) throw new Error('duplicate work ID');
  return log;
}

if (process.argv[1]?.endsWith('/coverage.ts')) {
  const path = process.argv.slice(2).find(arg=>arg.startsWith('--ledger='))?.slice(9);
  const log = readingLog(path ? JSON.parse(readFileSync(path,'utf8')) : {runs:[],intervals:[]});
  const work = currentPlan();
  const excluded = loadGlossary().filter(d=>'shape' in d && d.shape==='reserved').length * new Set(work.map(w=>w.unit)).size;
  const {pages,missing,unmapped,...scope} = inventory();
  const details = process.argv.includes('--details');
  console.log(JSON.stringify({...coverage(work,log.runs),excluded,pages:progress(pages,log.intervals),...(details && {pageIndex:pages}),...scope,
    missing:details?missing:missing.length,unmapped:details?unmapped:unmapped.length},null,2));
}
