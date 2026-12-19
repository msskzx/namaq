import { mkdirSync,renameSync,writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { validated } from '../../src/lib/knowledge/snapshot';
import { corpus } from './corpus';
import { writers } from './export';
import { library } from './library';
import { canonical,digest,ordered,packageGraph,type Graph } from './package';
import { reconciliation } from './reconcile';

export function combine(original:Graph,books:Graph):Graph {
  if (original.target!=='research' || books.target!=='research') throw new Error('research only');
  const entities=new Map(original.entities.map(e=>[e.id,e]));
  const witnesses=new Map(original.witnesses?.map(w=>[w.id,w]));
  for (const w of books.witnesses??[]) {
    const prior=witnesses.get(w.id);
    if (prior && canonical(prior)!==canonical(w)) throw new Error('witness conflict '+w.id);
    witnesses.set(w.id,w);
  }
  for (const e of books.entities) {
    const prior=entities.get(e.id);
    if (!prior) entities.set(e.id,e);
    else {
      if (prior.kind!==e.kind || e.facts.length) throw new Error('entity conflict '+e.id);
      const [first,...rest]=prior.attestations;
      const distinct=new Set([...rest,...e.attestations]);
      distinct.delete(first);
      entities.set(e.id,{...prior,attestations:[first,...distinct]});
    }
  }
  return ordered({...original,projection:'integrated',entities:[...entities.values()],witnesses:[...witnesses.values()],
    relations:[...original.relations,...books.relations],evidence:[...original.evidence,...books.evidence]});
}

function publish(dir:string,name:string,data:string) {
  const temp=join(dir,randomUUID());
  writeFileSync(temp,data);
  renameSync(temp,join(dir,name));
}

export async function integrate() {
  const {graph:prior,excluded,folders}=await validated(folders=>({
    ...corpus(folders,folders.flatMap(f=>f.units)),folders,
  }));
  const {graph:books,held}=library();
  const graph=combine(prior,books);
  const review=await reconciliation(graph,folders);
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
