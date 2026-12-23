import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { glossaryHashes } from '../../../src/lib/glossary/generated';
import { canonical,digest } from './records';
import type { reconciliation } from '../evaluation/reconcile';

export const control={
  revision:'2adace0b',
  reviewHash:'30a6e3a9cfe3d4e5085d0a7024b64fb4541db8d04426951b36705fe16d26b298',
  build:'4708fd83d6a57025d97de329412073d399ac461f491a48c31f19d46e1bf5ff2d',
};
export type Review=Awaited<ReturnType<typeof reconciliation>>;
export function baseline(root='.cache/graph/research/integrated') {
  const {reviewHash,build}=JSON.parse(readFileSync(join(root,'current.json'),'utf8'));
  if (reviewHash!==control.reviewHash || build!==control.build) throw new Error('baseline drift');
  const dir=join(root,reviewHash);
  const raw=readFileSync(join(dir,'review.json'),'utf8');
  const {artifacts:_artifacts,counts:_counts,build:id,...identity}=JSON.parse(readFileSync(join(dir,build,'manifest.json'),'utf8'));
  if (digest(raw)!==reviewHash || id!==build || digest(canonical(identity))!==build ||
      canonical(identity.glossaryHashes)!==canonical(glossaryHashes)) throw new Error('control mismatch');
  return {dir,graphHash:identity.graphHash as string,review:JSON.parse(raw) as Review};
}

export function inventory(review:Pick<Review,'batches'|'roster'>) {
  const seen=new Set<string>();
  function row<T>(locator:string[],record:T) {
    const id=canonical(locator);
    if (seen.has(id)) throw new Error('duplicate source row '+id);
    seen.add(id);
    return {id,hash:digest(canonical({control,glossaryHashes,id,record})),record};
  }
  const claims=review.batches.flatMap(b=>b.records.filter(r=>r.claim.relationshipType)
    .map(r=>row(['batch',b.path,r.claim.key],r)));
  const offsets=new Map<string,number>();
  const attendance=review.roster.map(r=>{
    const position=offsets.get(r.to)??0;
    offsets.set(r.to,position+1);
    return row(['participants',r.to,String(position)],r);
  });
  return [...claims,...attendance];
}

export function checkReplay(expected:{id:string;hash:string}[],actual:{id:string;hash:string}[]) {
  const remaining=new Map(expected.map(r=>[r.id,r.hash]));
  for (const r of actual) {
    if (!remaining.has(r.id) || remaining.get(r.id)!==r.hash) throw new Error('stale or duplicate decision '+r.id);
    remaining.delete(r.id);
  }
  if (remaining.size) throw new Error('missing decision');
}
