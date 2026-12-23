import { initialGraph } from './core';
export { combine } from './core';
import { eventSlugs } from '../../../src/lib/catalog/loadCatalog';
import { mkdirSync,renameSync,writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { writers } from '../writers';
import { canonical,digest,packageGraph } from './package';
import { reconciliation } from '../evaluation/reconcile';

function publish(dir:string,name:string,data:string) {
  const temp=join(dir,randomUUID());
  writeFileSync(temp,data);
  renameSync(temp,join(dir,name));
}

export async function assemble() {
  const {graph,folders,excluded,held}=await initialGraph();
  const ids=await eventSlugs();
  if(graph.entities.some(e=>e.kind==='EVENT'&&!ids.has(JSON.parse(e.id)[1]))) throw Error('unknown event');
  const review=await reconciliation(graph,folders);
  return {graph,folders,excluded,held,review};
}

export async function integrate() {
  const {graph,excluded,held,review}=await assemble();
  const audit=canonical({...review,excluded,held});
  const root='.cache/graph/research/integrated';
  const reviewHash=digest(audit);
  const dir=join(root,reviewHash);
  mkdirSync(dir,{recursive:true});
  publish(dir,'review.json',audit);
  const build=await packageGraph(dir,graph,writers);
  const totals={
    entities:graph.entities.length,relations:graph.relations.length,assertions:graph.evidence.length,
    witnesses:graph.witnesses?.length,excluded:excluded.length,held:held.length,
    historical:review.batches.flatMap(b=>b.records).filter(r=>r.claim.relationshipType).length,
    roster:review.roster.length,matchedRoster:review.roster.filter(r=>r.matches.length).length,
    routes:review.routes.length,pairs:review.routes.reduce((n,r)=>n+r.pairs.length,0),
  };
  publish(root,'current.json',canonical({build,reviewHash,totals}));
  console.log(JSON.stringify({dir,build,totals},null,2));
}

if (process.argv[1]?.endsWith('/integrated.ts')) void integrate();
