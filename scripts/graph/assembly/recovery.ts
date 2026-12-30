import { glossaryHashes } from '../../../src/lib/glossary/generated';
import { canonical,digest } from './records';
import type { reconciliation } from '../evaluation/reconcile';

export type Review=Awaited<ReturnType<typeof reconciliation>>;
export function inventory(review:Pick<Review,'batches'|'roster'>) {
  const seen=new Set<string>();
  function row<T>(locator:string[],record:T) {
    const id=canonical(locator);
    if (seen.has(id)) throw new Error('duplicate source row '+id);
    seen.add(id);
    return {id,hash:digest(canonical({glossaryHashes,id,record})),record};
  }
  const claims=review.batches.flatMap(b=>b.records.filter(r=>r.claim.relationshipType)
    .map(r=>row(['batch',b.path,r.claim.key],r)));
  const offsets=new Map<string,number>();
  const attendance=review.roster.map(r=>{
    const position=offsets.get(r.target)??0;
    offsets.set(r.target,position+1);
    return row(['participants',r.target,String(position)],r);
  });
  return [...claims,...attendance];
}
