import { readingDefinitions,loadGlossary,readingPredicate } from '../../../src/lib/glossary/registry';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence,UnresolvedMention,keyOf } from '../../../src/lib/knowledge/evidence';
import { inventory,progress } from '../extraction/pages';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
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
  intervals:z.array(z.strictObject({work:text.optional(),key:text,hash:text,from:z.number().int(),to:z.number().int(),outcome})),
  runs:z.array(z.strictObject({unit:text,predicate:text,source:text,witness:text,dependencies:text,definition:text,
    extractor:text,range:z.literal('whole-unit'),id:text,outcome,evidence:z.array(text),complete:z.boolean()})),
});
export function readingLog(input:unknown) {
  const log = ledger.parse(input);
  for (const {id,outcome:_outcome,evidence:_evidence,complete:_complete,...work} of log.runs) if (id!==hash(work)) throw new Error('invalid work ID');
  if (new Set(log.runs.map(r=>r.id)).size!==log.runs.length) throw new Error('duplicate work ID');
  return log;
}

export function confirmedRuns(work:Work[],log:ReturnType<typeof readingLog>,pages:ReturnType<typeof inventory>['pages'],folders=loadModel('.')) {
  if (!log.runs.length) return [];
  const current = new Set(work.map(w=>w.id));
  const projected = new Map(loadGlossary().map(d=>[d.id,readingPredicate(d)]));
  const lookup = unitLookup(folders);
  const source = new Map(pages.map(p=>[p.key,p]));
  return log.runs.map(run=>{
    if (!current.has(run.id) || !run.complete || !['found','absent'].includes(run.outcome)) return run;
    const incomplete = {...run,complete:false};
    const context = lookup(run.unit);
    if (!context) return incomplete;
    const {file,folder} = context;
    const keys = new Set(file.spans.map(s=>{
      const witness = folder.witnesses.find(w=>w.edition===s.edition)!;
      return 'data/history/sources/'+witness.slug+'/v'+s.volume+'/'+s.page+(s.layer==='MAIN'?'.md':'.notes.md');
    }));
    const required = [...keys].flatMap(k=>source.get(k)??[]);
    const intervals = log.intervals.filter(i=>i.work===run.id);
    if (required.length!==keys.size || !progress(required,intervals).complete) return incomplete;
    const claims = file.assertions.filter(a=>projected.get(a.predicate)===run.predicate && a.status!=='REJECTED');
    if (run.outcome==='absent') return claims.length ? incomplete : run;
    const ids = new Set(run.evidence);
    if (!claims.length || ids.size!==claims.length || ids.size!==run.evidence.length) return incomplete;
    for (const a of claims) {
      if (a.status==='LEGACY' || !ids.has(keyOf('assertion',run.unit,a.id))) return incomplete;
      try {resolveEvidence({unit:run.unit,assertion:a.id,predicate:a.predicate},lookup);}
      catch (err) {if (err instanceof UnresolvedMention) return incomplete;throw err;}
    }
    return run;
  });
}

async function reportCoverage() {
  const research=process.argv.includes('--research');
  const folders=loadModel('.');
  const {readAnnotations,researchReading}=await import('../extraction/historyRecovery');
  const overlay=research?await researchReading(folders,readAnnotations()):undefined;
  const path = process.argv.slice(2).find(arg=>arg.startsWith('--ledger='))?.slice(9);
  const log = readingLog(path ? JSON.parse(readFileSync(path,'utf8')) : {runs:[],intervals:[]});
  const work = currentPlan();
  const excluded = readingDefinitions().filter(d=>'shape' in d && d.shape==='reserved').length * new Set(work.map(w=>w.unit)).size;
  const {pages,missing,unmapped,...scope} = inventory();
  const details = process.argv.includes('--details');
  console.log(JSON.stringify({...coverage(work,confirmedRuns(work,log,pages,overlay?.folders??folders)),researchFindings:overlay?.added.size,excluded,pages:progress(pages,log.intervals),...(details && {pageIndex:pages}),...scope,
    missing:details?missing:missing.length,unmapped:details?unmapped:unmapped.length},null,2));
}

if (process.argv[1]?.endsWith('/coverage.ts')) void reportCoverage();
