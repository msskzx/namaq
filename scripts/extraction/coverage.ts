import { inventory,progress } from './pages';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { currentPlan,type Work } from './plan';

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

if (process.argv[1]?.endsWith('/coverage.ts')) {
  const work = currentPlan();
  const excluded = loadGlossary().filter(d=>'shape' in d && d.shape==='reserved').length * new Set(work.map(w=>w.unit)).size;
  const {pages,missing,unmapped,...scope} = inventory();
  const details = process.argv.includes('--details');
  console.log(JSON.stringify({...coverage(work,[]),excluded,pages:progress(pages,[]),...scope,
    missing:details?missing:missing.length,unmapped:details?unmapped:unmapped.length},null,2));
}
